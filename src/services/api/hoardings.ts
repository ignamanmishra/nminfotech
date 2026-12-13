import { supabase } from '@/services/supabase/client';

export interface HoardingRecord {
  id: string;
  name: string;
  businessId: string;
  businessName: string;
  location: string;
  size: string;
  vendor: string;
  monthlyCost: number;
  renewalDate: string;
  status: 'active' | 'expiring_soon' | 'pending_artwork';
  proofUploaded: boolean;
}

export async function fetchHoardings(businessId?: string): Promise<HoardingRecord[]> {
  try {
    let query = supabase
      .from('hoardings')
      .select(`
        id,
        name,
        business_id,
        location,
        size,
        vendor,
        monthly_cost,
        renewal_date,
        installation_proof_path,
        status,
        businesses (
          id,
          name,
          slug
        )
      `)
      .order('created_at', { ascending: false });

    if (businessId && businessId !== 'all') {
      query = query.or(`business_id.eq.${businessId}`);
    }

    const { data, error } = await query;
    if (error || !data) {
      console.warn('Supabase fetchHoardings error:', error);
      return [];
    }

    return data.map((h: any) => ({
      id: h.id,
      name: h.name,
      businessId: h.businesses?.slug || h.business_id,
      businessName: h.businesses?.name || 'Hospital Unit',
      location: h.location || 'Bhopal City',
      size: h.size || '30ft x 15ft',
      vendor: h.vendor || 'City Outdoor Agency',
      monthlyCost: Number(h.monthly_cost) || 0,
      renewalDate: h.renewal_date || 'N/A',
      status: (h.status as any) || 'active',
      proofUploaded: Boolean(h.installation_proof_path),
    }));
  } catch (err) {
    console.error('Failed to fetch hoardings:', err);
    return [];
  }
}

export async function createHoarding(params: {
  name: string;
  businessId: string;
  location: string;
  size: string;
  vendor: string;
  monthlyCost: number;
  renewalDate: string;
  status?: string;
}): Promise<HoardingRecord | null> {
  try {
    let targetBusinessUuid = params.businessId;
    let orgId: string | null = null;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetBusinessUuid)) {
      const { data: bData } = targetBusinessUuid === 'all'
        ? await supabase.from('businesses').select('id, organization_id').limit(1).maybeSingle()
        : await supabase.from('businesses').select('id, organization_id').eq('slug', targetBusinessUuid).maybeSingle();
      if (bData?.id) {
        targetBusinessUuid = bData.id;
        orgId = bData.organization_id || null;
      }
    } else {
      const { data: bData } = await supabase
        .from('businesses')
        .select('organization_id')
        .eq('id', targetBusinessUuid)
        .maybeSingle();
      orgId = bData?.organization_id || null;
    }

    const { data, error } = await supabase
      .from('hoardings')
      .insert({
        ...(orgId ? { organization_id: orgId } : {}),
        name: params.name,
        business_id: targetBusinessUuid,
        location: params.location,
        size: params.size,
        vendor: params.vendor,
        monthly_cost: params.monthlyCost,
        renewal_date: params.renewalDate,
        status: params.status || 'installed',
      })
      .select('id, name, business_id, location, size, vendor, monthly_cost, renewal_date, status')
      .single();

    if (error || !data) {
      console.error('Error creating hoarding:', error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      businessId: params.businessId,
      businessName: 'Hospital Unit',
      location: data.location,
      size: data.size,
      vendor: data.vendor,
      monthlyCost: Number(data.monthly_cost) || 0,
      renewalDate: data.renewal_date,
      status: data.status || 'active',
      proofUploaded: false,
    };
  } catch (err) {
    console.error('Exception creating hoarding:', err);
    return null;
  }
}

export async function deleteHoarding(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('hoardings').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}
