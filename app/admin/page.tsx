import { disableCampaign, enableCampaign } from '@/lib/actions/campaigns';
import { isAdmin, requireUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Campaign } from '@/lib/types';

export const dynamic = 'force-dynamic';

type AdminCampaign = Campaign & { click_events: { count: number }[] };

export default async function AdminPage() {
  const user = await requireUser();
  if (!isAdmin(user.email)) {
    return (
      <div className="card p-6">
        <h1 className="text-2xl font-black">Admin</h1>
        <p className="mt-2 text-slate-600">You do not have admin access.</p>
      </div>
    );
  }

  const supabase = createAdminClient();
  const { data: campaigns, error } = await supabase
    .from('campaigns')
    .select('*,click_events(count)')
    .order('created_at', { ascending: false })
    .limit(100)
    .returns<AdminCampaign[]>();
  if (error) throw new Error(error.message);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Admin review</h1>
        <p className="mt-2 text-slate-600">Review recent campaigns and disable or enable suspicious links.</p>
      </div>
      <div className="card divide-y overflow-hidden">
        {(campaigns || []).length === 0 ? <p className="p-5 text-slate-600">No campaigns found.</p> : null}
        {(campaigns || []).map((campaign) => (
          <article key={campaign.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_280px]">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">{campaign.name}</h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{campaign.status}</span>
                <span className="text-xs text-slate-500">{campaign.click_events?.[0]?.count || 0} clicks</span>
              </div>
              <p className="font-mono text-xs text-slate-600">/c/{campaign.slug}</p>
              <p className="break-all text-sm text-slate-700">Destination: {campaign.destination_url}</p>
              <p className="text-sm text-slate-600">Owner: {campaign.user_id}</p>
              {campaign.disabled_reason ? <p className="text-sm font-semibold text-red-700">Reason: {campaign.disabled_reason}</p> : null}
            </div>
            <div className="space-y-3">
              {campaign.status === 'disabled' ? (
                <form action={enableCampaign.bind(null, campaign.id)}>
                  <button className="btn-primary w-full">Enable</button>
                </form>
              ) : (
                <form action={disableCampaign.bind(null, campaign.id)} className="space-y-2">
                  <input className="input" name="reason" placeholder="Disable reason" />
                  <button className="btn-danger w-full">Disable</button>
                </form>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
