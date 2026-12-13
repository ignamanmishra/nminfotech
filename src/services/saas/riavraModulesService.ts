import { supabase } from '@/services/supabase/client';

export interface CrmCompanyRecord {
  id: string;
  organizationId: string;
  name: string;
  industry: string;
  website: string;
  phone: string;
  email: string;
  city: string;
  notes: string;
  createdAt: string;
}

export type DealStage = 'NEW' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';

export interface CrmDealRecord {
  id: string;
  organizationId: string;
  title: string;
  companyName: string;
  contactName: string;
  stage: DealStage;
  valueInr: number;
  ownerName: string;
  followUpAt: string | null;
  notes: string;
  createdAt: string;
}

export interface EmailCampaignRecord {
  id: string;
  organizationId: string;
  name: string;
  subject: string;
  bodyHtml: string;
  audienceSegment: string;
  status: 'DRAFT' | 'SCHEDULED' | 'SENT';
  recipientsCount: number;
  createdAt: string;
}

export interface MediaAssetRecord {
  id: string;
  organizationId: string;
  title: string;
  assetType: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  url: string;
  tags: string[];
  createdAt: string;
}

export interface PromptTemplateRecord {
  id: string;
  organizationId: string;
  title: string;
  category: string;
  provider: 'gemini' | 'openai' | 'claude';
  promptText: string;
  createdAt: string;
}

function isUuid(val?: string | null): boolean {
  return Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));
}

export async function fetchCrmCompanies(organizationId: string): Promise<CrmCompanyRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('crm_companies')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    industry: r.industry || '',
    website: r.website || '',
    phone: r.phone || '',
    email: r.email || '',
    city: r.city || '',
    notes: r.notes || '',
    createdAt: r.created_at,
  }));
}

export async function createCrmCompany(
  organizationId: string,
  payload: Omit<CrmCompanyRecord, 'id' | 'organizationId' | 'createdAt'>
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization required.' };
  const { error } = await supabase.from('crm_companies').insert({
    organization_id: organizationId,
    name: payload.name,
    industry: payload.industry,
    website: payload.website,
    phone: payload.phone,
    email: payload.email,
    city: payload.city,
    notes: payload.notes,
  });
  return error ? { success: false, error: error.message } : { success: true };
}

export async function fetchCrmDeals(organizationId: string): Promise<CrmDealRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('crm_deals')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    companyName: r.company_name || '',
    contactName: r.contact_name || '',
    stage: (r.stage || 'NEW') as DealStage,
    valueInr: Number(r.value_inr || 0),
    ownerName: r.owner_name || '',
    followUpAt: r.follow_up_at || null,
    notes: r.notes || '',
    createdAt: r.created_at,
  }));
}

export async function createCrmDeal(
  organizationId: string,
  payload: Omit<CrmDealRecord, 'id' | 'organizationId' | 'createdAt'>
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization required.' };
  const { error } = await supabase.from('crm_deals').insert({
    organization_id: organizationId,
    title: payload.title,
    company_name: payload.companyName,
    contact_name: payload.contactName,
    stage: payload.stage,
    value_inr: payload.valueInr,
    owner_name: payload.ownerName,
    follow_up_at: payload.followUpAt,
    notes: payload.notes,
  });
  return error ? { success: false, error: error.message } : { success: true };
}

export async function updateCrmDealStage(
  organizationId: string,
  dealId: string,
  stage: DealStage
): Promise<boolean> {
  if (!isUuid(organizationId)) return false;
  const { error } = await supabase
    .from('crm_deals')
    .update({ stage, updated_at: new Date().toISOString() })
    .eq('id', dealId)
    .eq('organization_id', organizationId);
  return !error;
}

export async function fetchEmailCampaigns(organizationId: string): Promise<EmailCampaignRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('email_campaigns')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    subject: r.subject,
    bodyHtml: r.body_html,
    audienceSegment: r.audience_segment || 'ALL_CONTACTS',
    status: (r.status || 'DRAFT') as EmailCampaignRecord['status'],
    recipientsCount: Number(r.recipients_count || 0),
    createdAt: r.created_at,
  }));
}

export async function createEmailCampaign(
  organizationId: string,
  payload: Omit<EmailCampaignRecord, 'id' | 'organizationId' | 'createdAt'>
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization required.' };
  const { error } = await supabase.from('email_campaigns').insert({
    organization_id: organizationId,
    name: payload.name,
    subject: payload.subject,
    body_html: payload.bodyHtml,
    audience_segment: payload.audienceSegment,
    status: payload.status,
    recipients_count: payload.recipientsCount,
  });
  return error ? { success: false, error: error.message } : { success: true };
}

export async function fetchMediaAssets(organizationId: string): Promise<MediaAssetRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('media_assets')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    assetType: (r.asset_type || 'IMAGE') as MediaAssetRecord['assetType'],
    url: r.url,
    tags: Array.isArray(r.tags) ? r.tags : [],
    createdAt: r.created_at,
  }));
}

export async function createMediaAsset(
  organizationId: string,
  payload: Omit<MediaAssetRecord, 'id' | 'organizationId' | 'createdAt'>
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization required.' };
  const { error } = await supabase.from('media_assets').insert({
    organization_id: organizationId,
    title: payload.title,
    asset_type: payload.assetType,
    url: payload.url,
    tags: payload.tags,
  });
  return error ? { success: false, error: error.message } : { success: true };
}

export async function fetchPromptTemplates(organizationId: string): Promise<PromptTemplateRecord[]> {
  if (!isUuid(organizationId)) return [];
  const { data, error } = await supabase
    .from('prompt_templates')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    category: r.category || 'MARKETING',
    provider: (r.provider || 'gemini') as PromptTemplateRecord['provider'],
    promptText: r.prompt_text,
    createdAt: r.created_at,
  }));
}

export async function createPromptTemplate(
  organizationId: string,
  payload: Omit<PromptTemplateRecord, 'id' | 'organizationId' | 'createdAt'>
): Promise<{ success: boolean; error?: string }> {
  if (!isUuid(organizationId)) return { success: false, error: 'Valid organization required.' };
  const { error } = await supabase.from('prompt_templates').insert({
    organization_id: organizationId,
    title: payload.title,
    category: payload.category,
    provider: payload.provider,
    prompt_text: payload.promptText,
  });
  return error ? { success: false, error: error.message } : { success: true };
}
