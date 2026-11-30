import { createHash } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import CreatorPublicationArtwork from '#/components/designs/CreatorPublicationArtwork';
import { getServerSession } from '#/lib/auth/session';
import {
  accounts,
  creatorProfiles,
  creatorPublications,
  db,
  projects,
} from '#/lib/db/index';
import { creatorProfileHref } from '#/lib/design-creators';
import { createCreatorPublicationPreview } from '#/lib/creator-publication-preview';
import { getCreatorPublicationImage } from '#/lib/creator-publication-image';
import type { DesignerSnapshot } from '#/lib/project-schemas';
import { updateCreatorPublication } from './actions';

export const metadata = {
  title: 'Publish design',
  robots: { index: false, follow: false },
};

const messages: Record<string, string> = {
  invalid: 'Enter a public title of up to 100 characters.',
  changed: 'The design changed. Review the updated preview before publishing.',
  profile: 'Publish your creator profile before publishing a design.',
  unavailable: 'This design is unavailable.',
  published: 'The public design is live on your creator profile.',
  removed: 'The design was removed from your creator profile.',
  consent: 'Confirm that the visible details can be shared publicly.',
  image:
    'The saved 3D image could not be loaded. Try again or choose the illustration.',
};

export default async function PublishDesignPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string; preview?: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession();
  if (!session) redirect('/my-account');
  if (!z.string().uuid().safeParse(id).success) notFound();

  const [project] = await db
    .select({
      title: projects.title,
      designState: projects.designState,
      screenshot: projects.screenshotPath,
      thumbnail: projects.thumbnailPath,
      profile: {
        slug: creatorProfiles.slug,
        published: creatorProfiles.published,
      },
      publication: { title: creatorPublications.title },
    })
    .from(projects)
    .innerJoin(accounts, eq(accounts.id, projects.accountId))
    .leftJoin(
      creatorProfiles,
      eq(creatorProfiles.accountId, projects.accountId),
    )
    .leftJoin(
      creatorPublications,
      eq(creatorPublications.projectId, projects.id),
    )
    .where(
      and(
        eq(projects.id, id),
        eq(projects.accountId, session.accountId),
        eq(accounts.status, 'active'),
      ),
    );
  if (!project) notFound();

  const { status, preview: requestedPreview } = await searchParams;
  const path = `/my-account/designs/${id}/publish`;
  const savedImage =
    requestedPreview === 'illustration'
      ? null
      : await getCreatorPublicationImage(project.screenshot, project.thumbnail);
  const preview =
    requestedPreview === 'illustration'
      ? createCreatorPublicationPreview(
          (project.designState as DesignerSnapshot | null) ?? {},
        )
      : savedImage;
  const previewHash = createHash('sha256')
    .update(JSON.stringify(preview))
    .digest('hex');
  const message =
    status && Object.hasOwn(messages, status) ? messages[status] : null;
  const profile = project.profile;
  const publication = project.publication;

  return (
    <main className="day:bg-[#f7f4ee] day:text-[#1a1714] min-h-screen bg-[#0c0b0a] px-5 py-10 text-white">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/my-account"
          className="text-sm underline underline-offset-4"
        >
          Back to saved designs
        </Link>
        <header>
          <h1 className="font-serif text-4xl">Publish to Creator profile</h1>
          <p className="day:text-stone-700 mt-3 text-stone-300">
            Review the image and title that visitors will see on your creator
            profile.
          </p>
        </header>
        {message && (
          <p role="status" className="border-l-2 border-[#b1883d] pl-3">
            {message}
          </p>
        )}
        {publication && (
          <div className="day:border-black/15 flex flex-wrap items-center justify-between gap-3 border-y border-white/15 py-3">
            {profile?.published ? (
              <Link
                href={creatorProfileHref(profile.slug)}
                className="underline underline-offset-4"
              >
                View creator profile
              </Link>
            ) : (
              <p>Hidden while your creator profile is unpublished</p>
            )}
            <form id="unpublish" action={updateCreatorPublication}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="intent" value="unpublish" />
              <button
                type="submit"
                className="min-h-11 px-2 text-sm underline underline-offset-4"
              >
                Unpublish design
              </button>
            </form>
          </div>
        )}
        <nav
          aria-label="Publication preview"
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
        >
          <Link
            href={path}
            aria-current={
              requestedPreview !== 'illustration' ? 'page' : undefined
            }
            className="underline underline-offset-4 aria-[current=page]:font-semibold"
          >
            Saved 3D image
          </Link>
          <Link
            href={`${path}?preview=illustration`}
            aria-current={
              requestedPreview === 'illustration' ? 'page' : undefined
            }
            className="underline underline-offset-4 aria-[current=page]:font-semibold"
          >
            Illustration without personal details
          </Link>
        </nav>
        {!savedImage && requestedPreview !== 'illustration' && !message && (
          <p role="status">{messages.image}</p>
        )}
        {preview && (
          <figure className="day:border-black/15 overflow-hidden rounded-sm border border-white/15">
            <CreatorPublicationArtwork
              preview={preview}
              title={project.title}
            />
            <figcaption className="px-4 py-3 text-sm">
              {savedImage
                ? 'Saved 3D image'
                : 'Illustration without inscriptions, dates and uploaded photos'}
            </figcaption>
          </figure>
        )}
        {profile?.published && preview && (
          <form action={updateCreatorPublication} className="space-y-4">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="intent" value="publish" />
            <input
              type="hidden"
              name="mode"
              value={savedImage ? 'saved' : 'illustration'}
            />
            <input type="hidden" name="previewHash" value={previewHash} />
            <label className="block space-y-1">
              <span>Public title</span>
              <input
                className="day:border-black/20 day:bg-white block w-full rounded border border-white/20 bg-white/5 px-3 py-2.5"
                name="title"
                required
                maxLength={100}
                defaultValue={publication?.title ?? project.title.slice(0, 100)}
              />
            </label>
            {savedImage && (
              <label className="day:text-stone-700 flex items-start gap-2 text-sm text-stone-300">
                <input
                  type="checkbox"
                  required
                  name="consent"
                  className="mt-0.5 accent-[#b1883d]"
                />
                I confirm that everything visible in the saved image, including
                inscriptions and photos, can be shared publicly.
              </label>
            )}
            <button
              type="submit"
              className="min-h-11 rounded bg-[#cfac6c] px-5 font-semibold text-[#181410] hover:bg-[#e0c48c]"
            >
              {publication ? 'Update public design' : 'Publish design'}
            </button>
          </form>
        )}
        {!profile?.published && (
          <p>
            Publish your{' '}
            <Link
              href="/my-account/creator"
              className="underline underline-offset-4"
            >
              Creator profile
            </Link>{' '}
            to make designs visible in the gallery.
          </p>
        )}
      </div>
    </main>
  );
}
