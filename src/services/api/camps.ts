import { supabase } from '@/services/supabase/client';

export interface CampRecord {
  id: string;
  name: string;
  businessId: string;
  businessName: string;
  type: string;
  location: string;
  doctorName: string;
  date: string;
  expectedAttendance: number;
  actualAttendance: number;
  patientsScreened: number;
  leadsGenerated: number;
  expense: number;
  status: 'planning' | 'approved' | 'active' | 'completed' | 'proof_pending';
  proofUploaded: boolean;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchCamps(businessId?: string): Promise<CampRecord[]> {
  try {
    let query = supabase
      .from('marketing_camps')
      .select(`
        id,
        name,
        business_id,
        camp_type,
        location_name,
        doctor_name,
        start_date,
        expected_attendance,
        actual_attendance,
        patient_count,
        lead_count,
        expense,
        status,
        report_notes,
        businesses (
          id,
          name,
          slug
        )
      `)
      .order('created_at', { ascending: false });

    if (businessId && businessId !== 'all' && UUID_REGEX.test(businessId)) {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }

    return data.map((c: any) => ({
      id: c.id,
      name: c.name,
      businessId: c.businesses?.slug || c.business_id || '',
      businessName: c.businesses?.name || 'Business Unit',
      type: c.camp_type || 'Free Health Screening',
      location: c.location_name || 'Central Location',
      doctorName: c.doctor_name || 'Senior Consultant',
      date: c.start_date || new Date().toISOString().split('T')[0],
      expectedAttendance: Number(c.expected_attendance) || 0,
      actualAttendance: Number(c.actual_attendance) || 0,
      patientsScreened: Number(c.patient_count) || 0,
      leadsGenerated: Number(c.lead_count) || 0,
      expense: Number(c.expense) || 0,
      status: (c.status as CampRecord['status']) || 'approved',
      proofUploaded: c.status === 'completed' || Boolean(c.report_notes),
    }));
  } catch {
    return [];
  }
}

export async function createCamp(payload: {
  name: string;
  businessId: string;
  type: string;
  location: string;
  doctorName: string;
  date: string;
  expectedAttendance: number;
  expense: number;
}): Promise<{ success: boolean; camp?: CampRecord; error?: string }> {
  try {
    let resolvedBusinessId: string | null = UUID_REGEX.test(payload.businessId) ? payload.businessId : null;
    let resolvedBusinessName = 'Business Unit';

    if (!resolvedBusinessId && payload.businessId) {
      const { data: bData } = await supabase
        .from('businesses')
        .select('id, name')
        .eq('slug', payload.businessId)
        .maybeSingle();
      if (bData) {
        resolvedBusinessId = bData.id;
        resolvedBusinessName = bData.name;
      }
    }

    const { data, error } = await supabase
      .from('marketing_camps')
      .insert({
        name: payload.name,
        business_id: resolvedBusinessId,
        camp_type: payload.type,
        location_name: payload.location || 'Central Location',
        doctor_name: payload.doctorName || 'Senior Consultant',
        start_date: payload.date,
        end_date: payload.date,
        expected_attendance: Number(payload.expectedAttendance) || 0,
        expense: Number(payload.expense) || 0,
        status: 'approved',
      })
      .select('id, name, business_id, camp_type, location_name, doctor_name, start_date, expected_attendance, actual_attendance, patient_count, lead_count, expense, status')
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || 'Failed to save camp record to Supabase.' };
    }

    return {
      success: true,
      camp: {
        id: data.id,
        name: data.name,
        businessId: payload.businessId || data.business_id || '',
        businessName: resolvedBusinessName,
        type: data.camp_type,
        location: data.location_name,
        doctorName: data.doctor_name || 'Senior Consultant',
        date: data.start_date,
        expectedAttendance: Number(data.expected_attendance) || 0,
        actualAttendance: Number(data.actual_attendance) || 0,
        patientsScreened: Number(data.patient_count) || 0,
        leadsGenerated: Number(data.lead_count) || 0,
        expense: Number(data.expense) || 0,
        status: (data.status as CampRecord['status']) || 'approved',
        proofUploaded: false,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create camp' };
  }
}

export async function verifyCampProof(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('marketing_camps')
      .update({
        status: 'completed',
        report_notes: `Proof verified at ${new Date().toISOString()}`,
      })
      .eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCamp(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('marketing_camps').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}
