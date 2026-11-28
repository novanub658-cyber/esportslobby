import { getSessionProfile } from '../../lib/auth';

// /admin sends each person to their own dashboard.
export default function AdminHome() { return null; }

export async function getServerSideProps(ctx) {
  const { user, profile } = await getSessionProfile(ctx);
  if (!user || !profile) return { redirect: { destination: '/admin/login', permanent: false } };
  return { redirect: { destination: profile.role === 'owner' ? '/admin/owner' : '/admin/editor', permanent: false } };
}
