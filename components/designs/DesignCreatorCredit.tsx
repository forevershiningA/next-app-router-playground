import Link from 'next/link';
import CreatorAvatar from './CreatorAvatar';
import {
  creatorProfileHref,
  foreverShiningCreator,
} from '#/lib/design-creators';

export default function DesignCreatorCredit({
  creator = foreverShiningCreator,
}: {
  creator?: { slug: string; displayName: string; avatar?: string | null };
} = {}) {
  return (
    <>
      Designed by{' '}
      <Link
        className="inline-flex items-center gap-1.5 align-middle font-medium underline underline-offset-4"
        href={creatorProfileHref(creator.slug)}
      >
        {creator.avatar && <CreatorAvatar src={creator.avatar} size={20} />}
        <span>{creator.displayName}</span>
      </Link>
    </>
  );
}
