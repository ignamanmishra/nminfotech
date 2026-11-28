import { supabase } from '@/services/supabase/client';

export interface TaskRecord {
  id: string;
  title: string;
  description?: string;
  businessId: string;
  businessName?: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  status: 'new' | 'assigned' | 'in_progress' | 'pending_review' | 'completed' | 'overdue' | 'escalated';
  dueDate: string;
  proofRequired: boolean;
  proofStatus?: 'none' | 'submitted' | 'verified' | 'rejected';
}

export async function fetchTasks(businessId?: string): Promise<TaskRecord[]> {
  try {
    let query = supabase
      .from('tasks')
      .select(`
        id,
        title,
        description,
        business_id,
        priority,
        status,
        due_date,
        proof_required,
        proof_status,
        businesses (
          id,
          name,
          slug
        )
      `)
      .order('due_date', { ascending: true });

    if (businessId && businessId !== 'all') {
      query = query.or(`business_id.eq.${businessId}`);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((t: any) => ({
      id: t.id,
      title: t.title,
      description: t.description || '',
      businessId: t.businesses?.slug || t.business_id,
      businessName: t.businesses?.name || 'Operating Unit',
      priority: t.priority as any,
      status: t.status as any,
      dueDate: t.due_date || new Date().toISOString(),
      proofRequired: Boolean(t.proof_required),
      proofStatus: t.proof_status as any,
    }));
  } catch (err) {
    console.warn('Unable to query Supabase tasks:', err);
    return [];
  }
}

export async function createTask(task: {
  title: string;
  description?: string;
  businessId: string;
  priority: string;
  dueDate: string;
  proofRequired?: boolean;
}): Promise<TaskRecord | null> {
  try {
    let resolvedBusinessId = task.businessId;
    const { data: bData } = await supabase
      .from('businesses')
      .select('id, name')
      .or(`slug.eq.${task.businessId},id.eq.${task.businessId}`)
      .single();

    if (bData) {
      resolvedBusinessId = bData.id;
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        title: task.title,
        description: task.description || '',
        business_id: resolvedBusinessId,
        priority: task.priority || 'normal',
        status: 'in_progress',
        due_date: task.dueDate || new Date(Date.now() + 86400000 * 2).toISOString(),
        proof_required: Boolean(task.proofRequired),
        proof_status: task.proofRequired ? 'none' : 'verified',
      })
      .select()
      .single();

    if (error || !data) {
      console.error('Failed to create task in Supabase:', error);
      return null;
    }

    return {
      id: data.id,
      title: data.title,
      description: data.description,
      businessId: task.businessId,
      businessName: bData?.name || 'Operating Unit',
      priority: data.priority,
      status: data.status,
      dueDate: data.due_date,
      proofRequired: Boolean(data.proof_required),
      proofStatus: data.proof_status,
    };
  } catch (err) {
    console.error('Error creating task:', err);
    return null;
  }
}

export async function updateTask(
  id: string,
  updates: Partial<TaskRecord>
): Promise<boolean> {
  try {
    const payload: any = {};
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.priority !== undefined) payload.priority = updates.priority;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.proofStatus !== undefined) payload.proof_status = updates.proofStatus;
    if (updates.dueDate !== undefined) payload.due_date = updates.dueDate;

    const { error } = await supabase.from('tasks').update(payload).eq('id', id);
    if (error) {
      console.error('Update task error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error updating task:', err);
    return false;
  }
}

export async function deleteTask(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) {
      console.error('Delete task error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error deleting task:', err);
    return false;
  }
}
