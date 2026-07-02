import Link from 'next/link';
import { signUp } from '@/lib/actions/auth';

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-md">
      <form action={signUp} className="card grid gap-5 p-6">
        <div>
          <h1 className="text-2xl font-black">Create account</h1>
          <p className="mt-2 text-sm text-slate-600">Start with the free plan: 3 campaigns and 250 clicks per month.</p>
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        <button className="btn-primary">Sign up</button>
        <p className="text-sm text-slate-600">Already have an account? <Link href="/login" className="font-semibold text-brand-700">Log in</Link></p>
      </form>
    </div>
  );
}
