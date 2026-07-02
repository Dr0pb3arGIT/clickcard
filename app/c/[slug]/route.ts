import { NextRequest, NextResponse } from 'next/server';
import { parseDeviceBrowser } from '@/lib/device';
import { hashIp } from '@/lib/ip';
import { createAdminClient } from '@/lib/supabase/admin';
import { planLimits, type Campaign, type Plan } from '@/lib/types';

export const dynamic = 'force-dynamic';

type ProfileRow = { plan: Plan | null };

function requestIp(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || null;
  return request.headers.get('x-real-ip');
}

async function monthlyClickLimitReached(supabase: ReturnType<typeof createAdminClient>, userId: string) {
  const { data: profile } = await supabase.from('profiles').select('plan').eq('user_id', userId).maybeSingle<ProfileRow>();
  const plan = profile?.plan || 'free';
  const limit = planLimits[plan].clicksPerMonth;
  if (!Number.isFinite(limit)) return false;
  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);
  const { count, error } = await supabase
    .from('click_events')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', monthStart.toISOString());
  if (error) throw new Error(error.message);
  return (count || 0) >= limit;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = createAdminClient();
  const { data: campaign, error } = await supabase
    .from('campaigns')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'active')
    .single<Campaign>();

  if (error || !campaign) return new NextResponse('Campaign not found or inactive.', { status: 404 });
  if (await monthlyClickLimitReached(supabase, campaign.user_id)) {
    return new NextResponse('Campaign owner has reached the monthly click limit.', { status: 429 });
  }

  const userAgent = request.headers.get('user-agent');
  await supabase.from('click_events').insert({
    campaign_id: campaign.id,
    user_id: campaign.user_id,
    referrer: request.headers.get('referer'),
    user_agent: userAgent,
    ip_hash: hashIp(requestIp(request)),
    device_browser: parseDeviceBrowser(userAgent || ''),
  });

  return NextResponse.redirect(campaign.destination_url, { status: 302 });
}
