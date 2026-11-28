import { supabase } from '@/services/supabase/client';

export interface TaskRecord {
  id: string;
  title: string;
  description?: string;
  businessId: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  status: string;
  dueDate: string;
  proofRequired: boolean;
}

export async function fetchTasks(businessId?: string): Promise<TaskRecord[]> {
  try {
    let query = supabase
      .from('tasks')
      .select('id, title, description, business_id, priority, status, due_date, proof_required')
      .order('due_date', { ascending: true });

    if (businessId && businessId !== 'all') {
      query = query.eq('business_id', businessId);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      businessId: t.business_id,
      priority: t.priority as any,
      status: t.status,
      dueDate: t.due_date,
      proofRequired: Boolean(t.proof_required),
    }));
  } catch (err) {
    console.warn('Unable to query Supabase tasks:', err);
    return [];
  }
}
