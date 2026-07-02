import Link from 'next/link';
import { login } from '@/lib/actions/auth';

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <form action={login} className="card grid gap-5 p-6">
        <div>
          <h1 className="text-2xl font-black">Log in</h1>
          <p className="mt-2 text-sm text-slate-600">Access your ClickCard dashboard.</p>
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" name="password" type="password" autoComplete="current-password" required />
        </div>
        <button className="btn-primary">Log in</button>
        <p className="text-sm text-slate-600">No account? <Link href="/signup" className="font-semibold text-brand-700">Sign up</Link></p>
      </form>
    </div>
  );
}
