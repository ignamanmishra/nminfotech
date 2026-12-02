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
