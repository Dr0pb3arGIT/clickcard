import Link from 'next/link';
import { logout } from '@/lib/actions/auth';
import { getUser } from '@/lib/auth';
export async function Header() {
  const user = await getUser();
  return <header className="border-b bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4"><Link href="/" className="text-xl font-black tracking-tight">ClickCard</Link><nav className="flex items-center gap-3 text-sm">{user ? <><Link href="/dashboard" className="hover:text-brand-700">Dashboard</Link><Link href="/admin" className="hover:text-brand-700">Admin</Link><form action={logout}><button className="btn-secondary">Log out</button></form></> : <><Link href="/login" className="hover:text-brand-700">Log in</Link><Link href="/signup" className="btn-primary">Sign up</Link></>}</nav></div></header>;
}
