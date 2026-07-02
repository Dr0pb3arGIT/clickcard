import type { Campaign } from '@/lib/types';
import { appUrl } from '@/lib/url';
export function CopyLink({ campaign }: { campaign: Campaign }) { const url = appUrl(`/c/${campaign.slug}`); return <div className="flex gap-2"><input readOnly className="input" value={url} /><a className="btn-secondary" href={url} target="_blank">Open</a></div>; }
