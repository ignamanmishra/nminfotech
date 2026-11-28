import { supabase } from '@/services/supabase/client';

export interface CampaignRecord {
  id: string;
  name: string;
  businessId: string;
  campaignType: string;
  objective?: string;
  plannedBudget: number;
  actualSpend: number;
  status: string;
}

export async function fetchCampaigns(businessId?: string): Promise<CampaignRecord[]> {
  try {
    let query = supabase
      .from('campaigns')
      .select('id, name, business_id, campaign_type, objective, planned_budget, actual_spend, status');

    if (businessId && businessId !== 'all') {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((c) => ({
      id: c.id,
      name: c.name,
      businessId: c.business_id,
      campaignType: c.campaign_type,
      objective: c.objective,
      plannedBudget: Number(c.planned_budget) || 0,
      actualSpend: Number(c.actual_spend) || 0,
      status: c.status,
    }));
  } catch (err) {
    console.warn('Unable to query Supabase campaigns:', err);
    return [];
  }
}
