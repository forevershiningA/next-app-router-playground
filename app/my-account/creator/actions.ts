'use server';

import { revalidatePath } from 'next/cache';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import sharp from 'sharp';
import { getServerSession } from '#/lib/auth/session';
import { accounts, creatorProfiles, db } from '#/lib/db/index';
import {
  creatorProfileHref,
  foreverShiningCreator,
} from '#/lib/design-creators';
import {
  creatorReportFrequencies,
  getCreatorReportPeriod,
} from '#/lib/creator-report-schedule';

const profileSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  displayName: z.string().trim().min(2).max(80),
  country: z.string().trim().max(80),
  languages: z.string().trim().max(4096),
  specialties: z.string().trim().max(4096),
  bio: z.string().trim().max(800),
  published: z.boolean(),
  reportFrequency: z.enum(creatorReportFrequencies),
});

export type CreatorProfileResult = {
  error?: string;
  draft?: z.infer<typeof profileSchema>;
  profile?: z.infer<typeof profileSchema> & { avatar: string | null };
};

export async function saveCreatorProfile(
  _previous: CreatorProfileResult,
  form: FormData,
): Promise<CreatorProfileResult> {
  const session = await getServerSession();
  if (!session) return { error: 'Sign in to manage your creator profile.' };

  const combineChoices = (name: string) => {
    const entries = form.getAll(name);
    return entries.every((entry) => typeof entry === 'string')
      ? entries.join(', ')
      : undefined;
  };
  const parsed = profileSchema.safeParse({
    slug: form.get('slug'),
    displayName: form.get('displayName'),
    country: form.get('country'),
    languages: combineChoices('languages'),
    specialties: combineChoices('specialties'),
    bio: form.get('bio'),
    published: form.get('published') === 'on',
    reportFrequency: form.get('reportFrequency') ?? 'off',
  });
  if (!parsed.success)
    return {
      error:
        'Check the profile fields. Use letters, numbers and hyphens in the profile address.',
    };

  const { slug, ...fields } = parsed.data;
  if (
    session.accountId !==
      process.env.CREATOR_STUDIO_ACCOUNT_ID?.trim().toLowerCase() &&
    (slug === foreverShiningCreator.slug ||
      /^forever[\s-]*shining$/i.test(fields.displayName))
  ) {
    return {
      error: 'Choose a different public name and profile address.',
      draft: parsed.data,
    };
  }

  let avatar: string | null | undefined;
  const file = form.get('avatar');
  if (file instanceof File && file.size > 0) {
    if (file.size > 750 * 1024)
      return { error: 'Choose an avatar under 750 KB.', draft: parsed.data };

    try {
      const image = sharp(await file.arrayBuffer(), {
        limitInputPixels: 16_000_000,
      });
      const { format } = await image.metadata();
      if (format !== 'jpeg' && format !== 'png' && format !== 'webp')
        return {
          error: 'Choose a JPEG, PNG or WebP image.',
          draft: parsed.data,
        };
      const thumbnail = await image
        .rotate()
        .resize(144, 144, { fit: 'cover' })
        .webp({ quality: 80 })
        .toBuffer();
      avatar = `data:image/webp;base64,${thumbnail.toString('base64')}`;
    } catch {
      return {
        error: 'Could not read this image. Choose another avatar.',
        draft: parsed.data,
      };
    }
  } else if (form.get('removeAvatar') === 'on') {
    avatar = null;
  }

  const updates = avatar === undefined ? fields : { ...fields, avatar };
  const reportNextAt =
    fields.reportFrequency === 'off'
      ? null
      : getCreatorReportPeriod(fields.reportFrequency, new Date()).next;
  let profile;
  try {
    const account = await db.query.accounts.findFirst({
      columns: { id: true },
      where: and(
        eq(accounts.id, session.accountId),
        eq(accounts.status, 'active'),
      ),
    });
    if (!account) return { error: 'An active account is required.' };

    [profile] = await db
      .insert(creatorProfiles)
      .values({ accountId: account.id, slug, ...updates, reportNextAt })
      .onConflictDoUpdate({
        target: creatorProfiles.accountId,
        set: {
          ...updates,
          reportNextAt: sql`case when ${creatorProfiles.reportFrequency} is distinct from excluded.report_frequency
            then excluded.report_next_at else ${creatorProfiles.reportNextAt} end`,
          reportLeaseUntil: sql`case when ${creatorProfiles.reportFrequency} is distinct from excluded.report_frequency
            then null else ${creatorProfiles.reportLeaseUntil} end`,
        },
      })
      .returning({
        slug: creatorProfiles.slug,
        avatar: creatorProfiles.avatar,
      });
  } catch (error) {
    if (
      error instanceof Error &&
      'cause' in error &&
      error.cause &&
      typeof error.cause === 'object' &&
      'code' in error.cause &&
      error.cause.code === '23505'
    ) {
      return {
        error: 'This profile address is already taken.',
        draft: parsed.data,
      };
    }
    console.error('Failed to save the creator profile', error);
    return {
      error: 'The creator profile could not be saved. Try again.',
      draft: parsed.data,
    };
  }

  revalidatePath(creatorProfileHref(profile.slug));
  return { profile: { ...profile, ...fields } };
}
