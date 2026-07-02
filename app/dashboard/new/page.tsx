import { CampaignForm } from '@/components/CampaignForm';
import { createCampaign } from '@/lib/actions/campaigns';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function NewCampaignPage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-black">New campaign</h1>
        <p className="mt-2 text-slate-600">Create a branded redirect card and upload a preview image.</p>
      </div>
      <CampaignForm action={createCampaign} />
    </div>
  );
}
