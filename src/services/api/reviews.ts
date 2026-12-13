import { supabase } from '@/services/supabase/client';

export interface GoogleReviewRecord {
  id: string;
  businessId: string;
  businessName: string;
  reviewerName: string;
  rating: number;
  text: string;
  date: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  status: 'unanswered' | 'approved' | 'published';
  replyText?: string;
  receivedAt?: string;
  repliedAt?: string;
}

export async function fetchReviews(businessId?: string, organizationId?: string): Promise<GoogleReviewRecord[]> {
  try {
    // Strictly isolate Supabase reviews by organizationId (UUID); never leak seeded/other-tenant reviews
    const isUuid = Boolean(
      organizationId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(organizationId)
    );
    if (!isUuid) {
      return [];
    }

    let query = supabase
      .from('reviews')
      .select(`
        id,
        business_id,
        reviewer_name,
        rating,
        review_text,
        review_date,
        sentiment,
        response_status,
        businesses!inner (
          id,
          name,
          slug,
          organization_id
        ),
        review_responses (
          id,
          response_text,
          status,
          created_at
        )
      `)
      .eq('businesses.organization_id', organizationId)
      .order('review_date', { ascending: false });

    if (businessId && businessId !== 'all') {
      query = query.or(`business_id.eq.${businessId}`);
    }

    const { data, error } = await query;
    if (error || !data) {
      console.warn('Supabase fetchReviews error:', error);
      return [];
    }

    return data.map((r: any) => {
      const latestResponse = Array.isArray(r.review_responses) && r.review_responses.length > 0
        ? r.review_responses[0]?.response_text
        : undefined;

      return {
        id: r.id,
        businessId: r.businesses?.slug || r.business_id,
        businessName: r.businesses?.name || 'Hospital Unit',
        reviewerName: r.reviewer_name || 'Verified Patient',
        rating: Number(r.rating) || 5,
        text: r.review_text || '',
        date: r.review_date ? new Date(r.review_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
        sentiment: (r.sentiment as any) || (Number(r.rating) >= 4 ? 'positive' : Number(r.rating) === 3 ? 'neutral' : 'negative'),
        status: (r.response_status as any) || (latestResponse ? 'published' : 'unanswered'),
        replyText: latestResponse,
      };
    });
  } catch (err) {
    console.error('Failed to fetch reviews:', err);
    return [];
  }
}

export async function submitReviewReply(reviewId: string, replyText: string): Promise<boolean> {
  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reviewId);
    if (!isUuid) {
      await supabase
        .from('google_reviews')
        .update({ reply_comment: replyText, reply_update_time: new Date().toISOString() })
        .eq('external_review_id', reviewId);
      return true;
    }

    const { error: respErr } = await supabase
      .from('review_responses')
      .insert({
        review_id: reviewId,
        response_text: replyText,
        generated_by: 'human',
        status: 'published',
        published_at: new Date().toISOString(),
      });

    if (respErr) {
      console.error('Error inserting review response:', respErr);
      return false;
    }

    await supabase
      .from('reviews')
      .update({ response_status: 'published' })
      .eq('id', reviewId);

    return true;
  } catch (err) {
    console.error('Exception replying to review:', err);
    return false;
  }
}

export async function createReview(params: {
  businessId: string;
  reviewerName: string;
  rating: number;
  reviewText: string;
}): Promise<GoogleReviewRecord | null> {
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
      .from('reviews')
      .insert({
        business_id: targetBusinessUuid,
        reviewer_name: params.reviewerName,
        rating: params.rating,
        review_text: params.reviewText,
        review_date: new Date().toISOString(),
        sentiment: params.rating >= 4 ? 'positive' : params.rating === 3 ? 'neutral' : 'negative',
        response_status: 'unanswered',
      })
      .select('id, business_id, reviewer_name, rating, review_text, review_date, sentiment, response_status')
      .single();

    if (error || !data) {
      console.error('Error inserting review:', error);
      return null;
    }

    return {
      id: data.id,
      businessId: params.businessId,
      businessName: 'Hospital Unit',
      reviewerName: data.reviewer_name,
      rating: data.rating,
      text: data.review_text,
      date: 'Just now',
      sentiment: data.sentiment as any,
      status: 'unanswered',
    };
  } catch (err) {
    console.error('Exception creating review:', err);
    return null;
  }
}


export async function fetchPersistentGoogleReviews(
  organizationId: string,
  locationId?: string
): Promise<GoogleReviewRecord[]> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(organizationId)) {
    return [];
  }
  let q = supabase
    .from('google_reviews')
    .select('id, location_id, reviewer_name, star_rating, comment, review_update_time, review_create_time, reply_comment')
    .eq('organization_id', organizationId)
    .order('review_update_time', { ascending: false });

  if (locationId && locationId !== 'all') {
    q = q.eq('location_id', locationId);
  }

  const { data, error } = await q;
  if (error || !Array.isArray(data)) return [];

  const starMap: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
  return data.map((r: any) => {
    const rating = starMap[String(r.star_rating || 'FIVE').toUpperCase()] || 5;
    return {
      id: r.id,
      businessId: r.location_id,
      businessName: 'Google Business Profile',
      reviewerName: r.reviewer_name || 'Google User',
      rating,
      text: r.comment || '',
      date: r.review_update_time || r.review_create_time || new Date().toISOString(),
      sentiment: rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative',
      status: r.reply_comment ? 'published' : 'unanswered',
      replyText: r.reply_comment || undefined,
    };
  });
}

export async function triggerGbpReviewSync(organizationId: string, locationId?: string) {
  return supabase.functions.invoke('gbp-sync-reviews', {
    body: { organizationId, ...(locationId ? { locationId } : {}) },
  });
}
