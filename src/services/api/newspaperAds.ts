import { supabase } from '@/services/supabase/client';

export interface NewspaperAdRecord {
  id: string;
  newspaperName: string;
  edition: string;
  businessId: string;
  businessName: string;
  adSize: string;
  publicationDate: string;
  rate: number;
  paymentStatus: 'paid' | 'pending';
  clippingProofVerified: boolean;
}

export async function fetchNewspaperAds(businessId?: string): Promise<NewspaperAdRecord[]> {
  try {
    let query = supabase
      .from('newspaper_ads')
      .select(`
        id,
        newspaper_name,
        edition,
        business_id,
        ad_size,
        publication_date,
        rate,
        payment_status,
        publication_proof_path,
        status,
        businesses (
          id,
          name,
          slug
        )
      `)
      .order('publication_date', { ascending: false });

    if (businessId && businessId !== 'all') {
      query = query.or(`business_id.eq.${businessId}`);
    }

    const { data, error } = await query;
    if (error || !data) {
      console.warn('Supabase fetchNewspaperAds error:', error);
      return [];
    }

    return data.map((ad: any) => ({
      id: ad.id,
      newspaperName: ad.newspaper_name,
      edition: ad.edition || 'Main City Edition',
      businessId: ad.businesses?.slug || ad.business_id,
      businessName: ad.businesses?.name || 'Hospital Unit',
      adSize: ad.ad_size || 'Quarter Page',
      publicationDate: ad.publication_date || '',
      rate: Number(ad.rate) || 0,
      paymentStatus: (ad.payment_status as any) || 'pending',
      clippingProofVerified: Boolean(ad.publication_proof_path),
    }));
  } catch (err) {
    console.error('Failed to fetch newspaper ads:', err);
    return [];
  }
}

export async function createNewspaperAd(params: {
  newspaperName: string;
  edition: string;
  businessId: string;
  adSize: string;
  publicationDate: string;
  rate: number;
  paymentStatus?: 'paid' | 'pending';
}): Promise<NewspaperAdRecord | null> {
  try {
    let targetBusinessUuid = params.businessId;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetBusinessUuid)) {
      const { data: bData } = await supabase
        .from('businesses')
        .select('id')
        .eq('slug', targetBusinessUuid)
        .maybeSingle();
      if (bData?.id) {
        targetBusinessUuid = bData.id;
      }
    }

    const { data, error } = await supabase
      .from('newspaper_ads')
      .insert({
        newspaper_name: params.newspaperName,
        edition: params.edition,
        business_id: targetBusinessUuid,
        ad_size: params.adSize,
        publication_date: params.publicationDate,
        rate: params.rate,
        payment_status: params.paymentStatus || 'pending',
        status: 'published',
      })
      .select('id, newspaper_name, edition, business_id, ad_size, publication_date, rate, payment_status')
      .single();

    if (error || !data) {
      console.error('Error creating newspaper ad:', error);
      return null;
    }

    return {
      id: data.id,
      newspaperName: data.newspaper_name,
      edition: data.edition,
      businessId: params.businessId,
      businessName: 'Hospital Unit',
      adSize: data.ad_size,
      publicationDate: data.publication_date,
      rate: Number(data.rate) || 0,
      paymentStatus: data.payment_status as any,
      clippingProofVerified: false,
    };
  } catch (err) {
    console.error('Exception creating newspaper ad:', err);
    return null;
  }
}

export async function deleteNewspaperAd(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('newspaper_ads').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}
