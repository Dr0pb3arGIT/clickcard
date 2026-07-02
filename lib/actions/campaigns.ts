'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isAdmin, requireUser } from '@/lib/auth';
import { makeSlug } from '@/lib/slug';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { planLimits, type Campaign, type CampaignStatus, type Plan } from '@/lib/types';
import { validateDestinationUrl } from '@/lib/url';

const CAMPAIGN_IMAGE_BUCKET = 'campaign-images';

type ProfileRow = { plan: Plan | null };

type CampaignInsert = {
  user_id: string;
  name: string;
  image_url: string;
  destination_url: string;
  preview_title: string;
  preview_description: string;
  slug: string;
  status: CampaignStatus;
};

function stringValue(formData: FormData, key: string) {
  return String(formData.get(key) || '').trim();
}

function cleanStatus(value: string): CampaignStatus {
  return value === 'inactive' ? 'inactive' : 'active';
}

function assertPresent(value: string, label: string) {
  if (!value) throw new Error(`${label} is required.`);
  return value;
}

async function getUserPlan(supabase: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<Plan> {
  const { data } = await supabase.from('profiles').select('plan').eq('user_id', userId).maybeSingle<ProfileRow>();
  return data?.plan || 'free';
}

async function enforceCampaignLimit(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const plan = await getUserPlan(supabase, userId);
  const limit = planLimits[plan].campaigns;
  if (!Number.isFinite(limit)) return;
  const { count, error } = await supabase
    .from('campaigns')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .neq('status', 'disabled');
  if (error) throw new Error(error.message);
  if ((count || 0) >= limit) throw new Error(`Your ${plan} plan is limited to ${limit} campaigns.`);
}

async function uploadCampaignImage(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, file: File | null) {
  if (!file || file.size === 0) return null;
  if (!file.type.startsWith('image/')) throw new Error('Preview image must be an image file.');
  const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(CAMPAIGN_IMAGE_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from(CAMPAIGN_IMAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function createCampaign(formData: FormData) {
  const user = await requireUser();
  const supabase = await createClient();
  await enforceCampaignLimit(supabase, user.id);

  const destination = validateDestinationUrl(assertPresent(stringValue(formData, 'destination_url'), 'Destination URL'));
  if (!destination.ok) throw new Error(destination.error);

  const imageUrl = await uploadCampaignImage(supabase, user.id, formData.get('image') as File | null);
  if (!imageUrl) throw new Error('Preview image is required.');

  const campaign: CampaignInsert = {
    user_id: user.id,
    name: assertPresent(stringValue(formData, 'name'), 'Campaign name'),
    image_url: imageUrl,
    destination_url: destination.url,
    preview_title: assertPresent(stringValue(formData, 'preview_title'), 'Preview title'),
    preview_description: assertPresent(stringValue(formData, 'preview_description'), 'Preview description'),
    slug: makeSlug(stringValue(formData, 'name')),
    status: cleanStatus(stringValue(formData, 'status')),
  };

  const { data, error } = await supabase.from('campaigns').insert(campaign).select('id').single<{ id: string }>();
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard');
  redirect(`/dashboard/campaigns/${data.id}`);
}

export async function updateCampaign(id: string, formData: FormData) {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: existing, error: existingError } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single<Campaign>();
  if (existingError || !existing) throw new Error(existingError?.message || 'Campaign not found.');
  if (existing.status === 'disabled') throw new Error('Disabled campaigns cannot be edited.');

  const destination = validateDestinationUrl(assertPresent(stringValue(formData, 'destination_url'), 'Destination URL'));
  if (!destination.ok) throw new Error(destination.error);

  const uploadedImageUrl = await uploadCampaignImage(supabase, user.id, formData.get('image') as File | null);
  const status = cleanStatus(stringValue(formData, 'status'));
  const update: Partial<CampaignInsert> = {
    name: assertPresent(stringValue(formData, 'name'), 'Campaign name'),
    image_url: uploadedImageUrl || existing.image_url,
    destination_url: destination.url,
    preview_title: assertPresent(stringValue(formData, 'preview_title'), 'Preview title'),
    preview_description: assertPresent(stringValue(formData, 'preview_description'), 'Preview description'),
    status,
  };

  const { error } = await supabase.from('campaigns').update(update).eq('id', id).eq('user_id', user.id);
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard');
  revalidatePath(`/dashboard/campaigns/${id}`);
  redirect(`/dashboard/campaigns/${id}`);
}

async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user.email)) redirect('/dashboard');
  return user;
}

export async function disableCampaign(id: string, formData: FormData) {
  await requireAdmin();
  const supabase = createAdminClient();
  const reason = stringValue(formData, 'reason') || 'Disabled by admin review.';
  const { error } = await supabase.from('campaigns').update({ status: 'disabled', disabled_reason: reason }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin');
}

export async function enableCampaign(id: string) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from('campaigns').update({ status: 'active', disabled_reason: null }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin');
}
