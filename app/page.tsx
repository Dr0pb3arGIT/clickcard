import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <section className="space-y-6">
        <p className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">Branded redirect cards for lean campaigns</p>
        <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">Share one clean link. Track every click.</h1>
        <p className="max-w-2xl text-lg leading-8 text-slate-700">
          ClickCard turns campaign destinations into branded preview links with lightweight click analytics, plan limits, and admin safety controls.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/signup" className="btn-primary">Create your first card</Link>
          <Link href="/login" className="btn-secondary">Log in</Link>
        </div>
      </section>
      <section className="card p-6">
        <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-slate-900 p-6 text-white">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-100">Example card</p>
          <div className="mt-16 rounded-xl bg-white p-4 text-slate-950 shadow-xl">
            <div className="h-36 rounded-lg bg-slate-200" />
            <h2 className="mt-4 text-xl font-bold">Summer Launch</h2>
            <p className="mt-2 text-sm text-slate-600">A campaign preview that looks good before the redirect.</p>
            <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600">/c/summer-launch-a1b2c3</p>
          </div>
        </div>
      </section>
    </div>
  );
}
