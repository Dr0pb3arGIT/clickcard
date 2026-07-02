export type Plan = 'free' | 'starter' | 'pro';
export type CampaignStatus = 'active' | 'inactive' | 'disabled';
export type Campaign = {
  id: string; user_id: string; name: string; image_url: string; destination_url: string;
  preview_title: string; preview_description: string; slug: string; status: CampaignStatus;
  created_at: string; updated_at: string; disabled_reason?: string | null;
};
export type ClickEvent = { id:string; campaign_id:string; user_id:string; referrer:string|null; user_agent:string|null; ip_hash:string|null; device_browser:string|null; created_at:string };
export const planLimits = { free: { campaigns: 3, clicksPerMonth: 250 }, starter: { campaigns: 50, clicksPerMonth: 5000 }, pro: { campaigns: Number.POSITIVE_INFINITY, clicksPerMonth: 50000 } } as const;
