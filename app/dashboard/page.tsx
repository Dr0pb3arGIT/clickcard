import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Campaign } from '@/lib/types';

export const dynamic = 'force-dynamic';

type DashboardCampaign = Pick<Campaign, 'id' | 'name' | 'slug' | 'status' | 'created_at'> & { click_events: { count: number }[] };

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: campaigns, error } = await supabase
    .from('campaigns')
    .select('id,name,slug,status,created_at,click_events(count)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .returns<DashboardCampaign[]>();

  if (error) throw new Error(error.message);
  const rows = campaigns || [];
  const totalClicks = rows.reduce((sum, campaign) => sum + (campaign.click_events?.[0]?.count || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black">Dashboard</h1>
          <p className="mt-2 text-slate-600">Manage your campaigns and track basic totals.</p>
        </div>
        <Link href="/dashboard/new" className="btn-primary">New campaign</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><p className="text-sm text-slate-600">Campaigns</p><p className="mt-2 text-3xl font-black">{rows.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-600">Total clicks</p><p className="mt-2 text-3xl font-black">{totalClicks}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-600">Active</p><p className="mt-2 text-3xl font-black">{rows.filter((c) => c.status === 'active').length}</p></div>
      </div>
      <div className="card overflow-hidden">
        <div className="border-b px-5 py-4 font-bold">Campaigns</div>
        {rows.length === 0 ? (
          <div className="p-5 text-slate-600">No campaigns yet. Create one to get started.</div>
        ) : (
          <div className="divide-y">
            {rows.map((campaign) => (
              <Link key={campaign.id} href={`/dashboard/campaigns/${campaign.id}`} className="grid gap-2 px-5 py-4 hover:bg-slate-50 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                <div>
                  <p className="font-semibold">{campaign.name}</p>
                  <p className="font-mono text-xs text-slate-500">/c/{campaign.slug}</p>
                </div>
                <span className="text-sm text-slate-600">{campaign.click_events?.[0]?.count || 0} clicks</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{campaign.status}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
