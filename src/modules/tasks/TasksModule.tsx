import React, { useState, useEffect } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useBusiness } from '@/hooks/useBusiness';
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  TaskRecord,
} from '@/services/api/tasks';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Upload,
  Calendar,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const TasksModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();

  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form State
  const [formTask, setFormTask] = useState({
    title: '',
    description: '',
    businessId: businesses[0]?.id || 'sbh-women',
    priority: 'normal' as 'low' | 'normal' | 'high' | 'critical',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    proofRequired: false,
  });

  const loadTasks = async () => {
    setIsLoading(true);
    const data = await fetchTasks(isAllBusinesses ? undefined : selectedBusinessId);
    setTasks(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadTasks();
  }, [selectedBusinessId, isAllBusinesses]);

  const filteredTasks = tasks.filter((t) => {
    const matchesBusiness = isAllBusinesses || t.businessId === selectedBusinessId;
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchesBusiness && matchesSearch && matchesPriority;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTask.title) return;

    const res = await createTask({
      title: formTask.title,
      description: formTask.description,
      businessId: formTask.businessId,
      priority: formTask.priority,
      dueDate: new Date(formTask.dueDate).toISOString(),
      proofRequired: formTask.proofRequired,
    });

    if (res) {
      setTasks((prev) => [res, ...prev]);
      setIsCreateModalOpen(false);
      setFormTask({
        title: '',
        description: '',
        businessId: businesses[0]?.id || 'sbh-women',
        priority: 'normal',
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        proofRequired: false,
      });
    }
  };

  const handleToggleComplete = async (task: TaskRecord) => {
    const nextStatus = task.status === 'completed' ? 'in_progress' : 'completed';
    const ok = await updateTask(task.id, { status: nextStatus });
    if (ok) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this task from Supabase?')) {
      const ok = await deleteTask(id);
      if (ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }
    }
  };

  return (
    <PageContainer
      title="SLA Marketing Tasks & Accountability"
      subtitle="Strict Delegation, Proof-of-Work Verification & Escalation Engine"
      actions={
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Assign New Task
        </Button>
      }
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gradient-purple-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              Total Delegated
            </span>
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xl font-black font-mono">{filteredTasks.length} Tasks</div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              Assigned across operators
            </div>
          </div>
        </div>

        <div className="gradient-teal-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              Completed
            </span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xl font-black font-mono">
              {filteredTasks.filter((t) => t.status === 'completed').length} Tasks
            </div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              Verified proof submissions
            </div>
          </div>
        </div>

        <div className="gradient-coral-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              High Priority / Critical
            </span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xl font-black font-mono">
              {filteredTasks.filter((t) => t.priority === 'critical' || t.priority === 'high').length}
            </div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              Immediate action needed
            </div>
          </div>
        </div>

        <div className="gradient-mint-card rounded-xl p-4 text-slate-900 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">
              Proof Enforced
            </span>
            <Upload className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xl font-black font-mono">
              {filteredTasks.filter((t) => t.proofRequired).length} Proof Required
            </div>
            <div className="text-[10px] text-slate-700 font-semibold mt-0.5">
              Camera / invoice validation
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#7065f0]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200 bg-white"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
        </div>
      </Card>

      {/* Task List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="fluent-card p-12 text-center text-slate-400 text-xs font-bold">
            Loading tasks from Supabase...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="fluent-card p-12 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 text-[#7065f0] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              No Tasks in Database
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Your task queue is fresh and clean. Click below to assign your first task to a team member!
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-2"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Assign First Task
            </Button>
          </div>
        ) : (
          filteredTasks.map((t) => (
            <Card key={t.id} hover className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => handleToggleComplete(t)}
                  className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                    t.status === 'completed'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 hover:border-[#7065f0]'
                  }`}
                  title={t.status === 'completed' ? 'Mark In Progress' : 'Mark Completed'}
                >
                  {t.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <h3
                      className={`text-xs font-bold ${
                        t.status === 'completed'
                          ? 'line-through text-slate-400'
                          : 'text-slate-900'
                      }`}
                    >
                      {t.title}
                    </h3>
                    <Badge
                      variant={
                        t.priority === 'critical'
                          ? 'danger'
                          : t.priority === 'high'
                          ? 'warning'
                          : 'default'
                      }
                      size="sm"
                    >
                      {t.priority.toUpperCase()}
                    </Badge>
                  </div>

                  {t.description && (
                    <p className="text-[11px] text-slate-500 mt-0.5">{t.description}</p>
                  )}

                  <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400 font-semibold">
                    <span className="text-[#7065f0]">{t.businessName || t.businessId}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Due: {new Date(t.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                    {t.proofRequired && (
                      <span className="text-amber-600 flex items-center gap-1">
                        <Upload className="w-3 h-3" /> Proof Enforced
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  onClick={() => handleDelete(t.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Delete Task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Assign New Task</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Upload photo proof for health camp"
                  value={formTask.title}
                  onChange={(e) => setFormTask({ ...formTask, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block mb-1">Description / Instructions</label>
                <textarea
                  rows={3}
                  value={formTask.description}
                  onChange={(e) => setFormTask({ ...formTask, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Assigned Unit</label>
                  <select
                    value={formTask.businessId}
                    onChange={(e) => setFormTask({ ...formTask, businessId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Priority</label>
                  <select
                    value={formTask.priority}
                    onChange={(e) => setFormTask({ ...formTask, priority: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="critical">Critical (Director SLA)</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={formTask.dueDate}
                    onChange={(e) => setFormTask({ ...formTask, dueDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="proofReq"
                    checked={formTask.proofRequired}
                    onChange={(e) => setFormTask({ ...formTask, proofRequired: e.target.checked })}
                    className="rounded-md text-[#7065f0]"
                  />
                  <label htmlFor="proofReq" className="text-slate-800 font-bold">
                    Proof Required
                  </label>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Task
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
