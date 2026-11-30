import Link from 'next/link';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { getServerSession } from '#/lib/auth/session';
import { creatorProfiles, db } from '#/lib/db/index';
import CreatorProfileForm from './CreatorProfileForm';

export const metadata = {
  title: 'Creator profile',
  robots: { index: false, follow: false },
};

export default async function AccountCreatorPage() {
  const session = await getServerSession();
  if (!session) redirect('/my-account?creator=1');

  const profile = await db.query.creatorProfiles.findFirst({
    columns: { accountId: false, reportNextAt: false, reportLeaseUntil: false },
    where: eq(creatorProfiles.accountId, session.accountId),
  });

  return (
    <main className="day:bg-[#f7f4ee] day:text-[#1a1714] min-h-screen bg-[#0c0b0a] px-5 py-10 text-white sm:py-16">
      <div className="mx-auto max-w-xl">
        <Link
          href="/my-account"
          className="text-sm underline underline-offset-4"
        >
          Back to My Account
        </Link>
        <h1 className="mt-6 font-serif text-4xl">Creator profile</h1>
        <p className="day:text-stone-700 mt-3 text-stone-300">
          Choose the name and details visitors will see on your creator page.
          Your account email stays private.
        </p>
        <CreatorProfileForm profile={profile} />
      </div>
    </main>
  );
}
