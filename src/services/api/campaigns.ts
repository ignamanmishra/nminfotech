import { supabase } from '@/services/supabase/client';

export interface CampaignRecord {
  id: string;
  name: string;
  businessId: string;
  businessName?: string;
  campaignType: string;
  objective?: string;
  plannedBudget: number;
  actualSpend: number;
  startDate?: string;
  endDate?: string;
  status: string;
}

export async function fetchCampaigns(businessId?: string): Promise<CampaignRecord[]> {
  try {
    let query = supabase
      .from('campaigns')
      .select(`
        id,
        name,
        business_id,
        campaign_type,
        objective,
        planned_budget,
        actual_spend,
        start_date,
        end_date,
        status,
        businesses (
          id,
          name,
          slug
        )
      `)
      .order('created_at', { ascending: false });

    if (businessId && businessId !== 'all') {
      // Check if businessId is slug or UUID
      query = query.or(`business_id.eq.${businessId}`);
    }

    const { data, error } = await query;
    if (error || !data) {
      console.warn('Supabase fetchCampaigns error:', error);
      return [];
    }

    return data.map((c: any) => ({
      id: c.id,
      name: c.name,
      businessId: c.businesses?.slug || c.business_id,
      businessName: c.businesses?.name || 'Hospital Unit',
      campaignType: c.campaign_type || 'General',
      objective: c.objective || '',
      plannedBudget: Number(c.planned_budget) || 0,
      actualSpend: Number(c.actual_spend) || 0,
      startDate: c.start_date || '',
      endDate: c.end_date || '',
      status: c.status || 'active',
    }));
  } catch (err) {
    console.warn('Unable to query Supabase campaigns:', err);
    return [];
  }
}

export async function createCampaign(campaign: {
  name: string;
  businessId: string;
  campaignType: string;
  objective?: string;
  plannedBudget: number;
  startDate?: string;
  endDate?: string;
  status?: string;
}): Promise<CampaignRecord | null> {
  try {
    // 1. Resolve business UUID if slug passed
    let resolvedBusinessId = campaign.businessId;
    const { data: bData } = await supabase
      .from('businesses')
      .select('id, name')
      .or(`slug.eq.${campaign.businessId},id.eq.${campaign.businessId}`)
      .single();

    if (bData) {
      resolvedBusinessId = bData.id;
    }

    const { data, error } = await supabase
      .from('campaigns')
      .insert({
        name: campaign.name,
        business_id: resolvedBusinessId,
        campaign_type: campaign.campaignType,
        objective: campaign.objective,
        planned_budget: campaign.plannedBudget,
        actual_spend: 0,
        start_date: campaign.startDate || new Date().toISOString().split('T')[0],
        end_date: campaign.endDate || '2026-12-31',
        status: campaign.status || 'active',
      })
      .select('id, name, business_id, campaign_type, objective, planned_budget, actual_spend, start_date, end_date, status')
      .single();

    if (error || !data) {
      console.error('Failed to create campaign in Supabase:', error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      businessId: campaign.businessId,
      businessName: bData?.name || 'Hospital Unit',
      campaignType: data.campaign_type,
      objective: data.objective,
      plannedBudget: Number(data.planned_budget) || 0,
      actualSpend: Number(data.actual_spend) || 0,
      startDate: data.start_date,
      endDate: data.end_date,
      status: data.status,
    };
  } catch (err) {
    console.error('Error creating campaign:', err);
    return null;
  }
}

export async function updateCampaign(
  id: string,
  updates: Partial<{
    name: string;
    campaignType: string;
    objective: string;
    plannedBudget: number;
    status: string;
  }>
): Promise<boolean> {
  try {
    const payload: any = {};
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.campaignType !== undefined) payload.campaign_type = updates.campaignType;
    if (updates.objective !== undefined) payload.objective = updates.objective;
    if (updates.plannedBudget !== undefined) payload.planned_budget = updates.plannedBudget;
    if (updates.status !== undefined) payload.status = updates.status;

    const { error } = await supabase.from('campaigns').update(payload).eq('id', id);
    if (error) {
      console.error('Update campaign error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error updating campaign:', err);
    return false;
  }
}

export async function deleteCampaign(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('campaigns').delete().eq('id', id);
    if (error) {
      console.error('Delete campaign error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error deleting campaign:', err);
    return false;
  }
}
