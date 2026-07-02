import { notFound } from 'next/navigation';
import { CampaignForm } from '@/components/CampaignForm';
import { CopyLink } from '@/components/CopyLink';
import { updateCampaign } from '@/lib/actions/campaigns';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Campaign } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const supabase = await createClient();
  const { data: campaign, error } = await supabase.from('campaigns').select('*').eq('id', id).eq('user_id', user.id).single<Campaign>();
  if (error || !campaign) notFound();
  const action = updateCampaign.bind(null, campaign.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-black">Edit campaign</h1>
        <p className="mt-2 text-slate-600">Update preview details, destination, and status.</p>
      </div>
      <section className="card space-y-3 p-5">
        <h2 className="font-bold">Share link</h2>
        <CopyLink campaign={campaign} />
        {campaign.status === 'disabled' && <p className="text-sm font-semibold text-red-700">Disabled: {campaign.disabled_reason || 'No reason provided.'}</p>}
      </section>
      <CampaignForm action={action} campaign={campaign} />
    </div>
  );
}
