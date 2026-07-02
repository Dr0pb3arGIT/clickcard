import type { Campaign } from '@/lib/types';
export function CampaignForm({ action, campaign }: { action: (formData: FormData) => void | Promise<void>; campaign?: Campaign }) {
  return <form action={action} className="card grid gap-5 p-6" encType="multipart/form-data">
    <div><label className="label">Campaign name</label><input name="name" required className="input" defaultValue={campaign?.name} placeholder="Summer launch" /></div>
    <div><label className="label">Destination URL</label><input name="destination_url" required className="input" defaultValue={campaign?.destination_url} placeholder="https://example.com/landing" /></div>
    <div><label className="label">Preview title</label><input name="preview_title" required className="input" defaultValue={campaign?.preview_title} maxLength={90} /></div>
    <div><label className="label">Preview description</label><textarea name="preview_description" required className="input min-h-24" defaultValue={campaign?.preview_description} maxLength={220} /></div>
    <div><label className="label">Preview image {campaign ? '(leave blank to keep current)' : ''}</label><input name="image" type="file" accept="image/*" required={!campaign} className="input" /></div>
    <div><label className="label">Status</label><select name="status" className="input" defaultValue={campaign?.status || 'active'}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
    <button className="btn-primary">{campaign ? 'Save campaign' : 'Create campaign'}</button>
  </form>;
}
