import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
import {
  AlertTriangle,
  Clock,
  Flame,
  CheckCircle2,
  FileCheck,
  User,
  Calendar,
  Building,
  UploadCloud,
  Plus,
} from 'lucide-react';

interface TaskItem {
  id: string;
  title: string;
  description: string;
  businessId: string;
  businessName: string;
  assignedTo: string;
  assignedBy: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  status: 'new' | 'in_progress' | 'pending_proof' | 'completed' | 'overdue' | 'escalated';
  dueDate: string;
  proofRequired: boolean;
  proofSubmitted?: boolean;
  delayReason?: string;
  revisedDueDate?: string;
}

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'task-1',
    title: 'Upload Verified Photo Proofs for Rural Bhopal Eye Camp',
    description: 'Bhopal Rural Eye Camp was executed 3 days ago. 15 attendance and doctor consultation photos required.',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    assignedTo: 'Rahul Singh (Camp Lead)',
    assignedBy: 'Dr. SBH Director',
    priority: 'critical',
    status: 'escalated',
    dueDate: 'Yesterday, 5:00 PM',
    proofRequired: true,
    proofSubmitted: false,
    delayReason: 'Coordinator travelling back from rural site; photos pending camera card sync.',
  },
  {
    id: 'task-2',
    title: 'Review and Approve Negative 1-Star Google Review Response',
    description: 'Patient complaint regarding OPD wait times at Women Hospital requires human review.',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    assignedTo: 'Pooja Verma (Social Media Lead)',
    assignedBy: 'Naman Mishra',
    priority: 'high',
    status: 'overdue',
    dueDate: 'Today, 2:00 PM',
    proofRequired: false,
  },
  {
    id: 'task-3',
    title: 'Prepare December Meta Ads Festive Creatives & Copy',
    description: '5 ad variants each for Lasik Surgery and Cosmetic Derma laser packages.',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic',
    assignedTo: 'Creative Studio Desk',
    assignedBy: 'Naman Mishra',
    priority: 'normal',
    status: 'in_progress',
    dueDate: 'Tomorrow, 6:00 PM',
    proofRequired: true,
  },
  {
    id: 'task-4',
    title: 'Renew VIP Road Highway Hoarding Contract',
    description: 'Existing 3-month contract expiring on Dec 5th. Verify vendor rate and traffic metrics.',
    businessId: 'sbh-medibeauty',
    businessName: 'SBH Medibeauty / Salon',
    assignedTo: 'Offline Media Exec',
    assignedBy: 'Dr. SBH Director',
    priority: 'high',
    status: 'in_progress',
    dueDate: 'Dec 02, 2026',
    proofRequired: true,
  },
];

export const TasksModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const { user, hasPermission } = useAuth();

  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [activeTab, setActiveTab] = useState<'all' | 'escalations' | 'completed'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [proofModalTask, setProofModalTask] = useState<TaskItem | null>(null);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    businessId: businesses[0]?.id || 'sbh-women',
    assignedTo: 'Dr. Coordinator',
    priority: 'normal' as 'low' | 'normal' | 'high' | 'critical',
    dueDate: '',
    proofRequired: true,
  });

  const filteredTasks = tasks.filter((t) => {
    const matchesBusiness = isAllBusinesses || t.businessId === selectedBusinessId;
    if (activeTab === 'escalations') return matchesBusiness && (t.status === 'escalated' || t.status === 'overdue');
    if (activeTab === 'completed') return matchesBusiness && t.status === 'completed';
    return matchesBusiness;
  });

  const overdueCount = tasks.filter((t) => t.status === 'overdue' || t.status === 'escalated').length;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title) return;

    const matchedBusiness = businesses.find((b) => b.id === newTask.businessId);

    const created: TaskItem = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      businessId: newTask.businessId,
      businessName: matchedBusiness?.name || 'SBH Hospital',
      assignedTo: newTask.assignedTo,
      assignedBy: user?.fullName || 'Dr. SBH Director',
      priority: newTask.priority,
      status: 'in_progress',
      dueDate: newTask.dueDate || 'Next Monday, 5:00 PM',
      proofRequired: newTask.proofRequired,
    };

    setTasks([created, ...tasks]);
    setIsModalOpen(false);
    setNewTask({
      title: '',
      description: '',
      businessId: businesses[0]?.id || 'sbh-women',
      assignedTo: 'Dr. Coordinator',
      priority: 'normal',
      dueDate: '',
      proofRequired: true,
    });
  };

  const handleCompleteTask = (task: TaskItem) => {
    if (task.proofRequired && !task.proofSubmitted) {
      setProofModalTask(task);
      return;
    }
    setTasks(
      tasks.map((t) => (t.id === task.id ? { ...t, status: 'completed' } : t))
    );
  };

  const handleUploadProof = () => {
    if (!proofModalTask) return;
    setTasks(
      tasks.map((t) =>
        t.id === proofModalTask.id
          ? { ...t, proofSubmitted: true, status: 'completed' }
          : t
      )
    );
    setProofModalTask(null);
    alert('Proof photo attachment verified. Task marked completed!');
  };

  const handleEscalateTask = (task: TaskItem) => {
    setTasks(
      tasks.map((t) =>
        t.id === task.id ? { ...t, status: 'escalated' } : t
      )
    );
    alert(`Task escalated to Director & Marketing Head. Notification email queued!`);
  };

  return (
    <PageContainer
      title="Task Delegation & Accountability Engine"
      subtitle="Strict SLA Enforcement, Verified Proof of Work, and Escalations"
      actions={
        hasPermission('tasks.create') && (
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Delegate New Task
          </Button>
        )
      }
    >
      {/* SLA ESCALATION NOTICE */}
      {overdueCount > 0 && (
        <div className="fluent-card p-4 border border-rose-200 bg-rose-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div className="text-xs space-y-0.5">
              <span className="font-black text-rose-950 block">
                {overdueCount} Critical Marketing Tasks Have Breached SLA Deadlines
              </span>
              <span className="text-rose-700">
                Automatic escalations have alerted the Executive Director. Delay explanations do not close tasks without proof.
              </span>
            </div>
          </div>
          <Badge variant="danger" size="sm" className="shrink-0">
            Escalation Active
          </Badge>
        </div>
      )}

      {/* FILTER TABS */}
      <div className="flex items-center gap-2 border-b border-[#f0f1f8] pb-3 text-xs font-bold">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'all'
              ? 'bg-[#eff0fe] text-[#7065f0]'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab('escalations')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
            activeTab === 'escalations'
              ? 'bg-rose-50 text-rose-600'
              : 'text-slate-600 hover:text-rose-600'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          SLA Breaches ({overdueCount})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'completed'
              ? 'bg-emerald-50 text-emerald-600'
              : 'text-slate-600 hover:text-emerald-600'
          }`}
        >
          Completed ({tasks.filter((t) => t.status === 'completed').length})
        </button>
      </div>

      {/* TASKS LIST */}
      <div className="space-y-4">
        {filteredTasks.map((task) => {
          const isOverdue = task.status === 'overdue' || task.status === 'escalated';
          return (
            <Card
              key={task.id}
              hover
              className={`space-y-3 border ${
                task.status === 'escalated'
                  ? 'border-rose-300 bg-rose-50/20'
                  : 'border-[#f0f1f8]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      task.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-600'
                        : isOverdue
                        ? 'bg-rose-100 text-rose-600'
                        : 'bg-[#eff0fe] text-[#7065f0]'
                    }`}
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : isOverdue ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <Clock className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-sm tracking-tight">
                        {task.title}
                      </span>
                      <Badge
                        variant={
                          task.priority === 'critical'
                            ? 'danger'
                            : task.priority === 'high'
                            ? 'warning'
                            : 'default'
                        }
                        size="sm"
                      >
                        {task.priority.toUpperCase()}
                      </Badge>
                      {task.status === 'escalated' && (
                        <Badge variant="danger" size="sm">
                          DIRECTOR ESCALATED
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#8a92a6] mt-1 font-medium">
                      <span className="flex items-center gap-1 text-slate-700 font-bold">
                        <Building className="w-3.5 h-3.5" />
                        {task.businessName}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Assignee: <strong className="text-slate-800">{task.assignedTo}</strong>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-mono text-rose-600 font-bold">
                        <Calendar className="w-3.5 h-3.5" />
                        Due: {task.dueDate}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                  {task.proofRequired && (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg bg-indigo-50 text-[#7065f0] border border-indigo-100 flex items-center gap-1">
                      <FileCheck className="w-3 h-3" />
                      {task.proofSubmitted ? 'Proof Attached' : 'Proof Required'}
                    </span>
                  )}

                  {task.status !== 'completed' && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleCompleteTask(task)}
                      >
                        {task.proofRequired && !task.proofSubmitted
                          ? 'Upload Proof & Close'
                          : 'Mark Completed'}
                      </Button>
                      {task.status !== 'escalated' && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleEscalateTask(task)}
                        >
                          Escalate SLA
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-600 pl-12 leading-relaxed">
                {task.description}
              </p>

              {task.delayReason && (
                <div className="ml-12 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong className="font-bold">Operator Delay Explanation:</strong> {task.delayReason}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* CREATE TASK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg fluent-card p-6 bg-white rounded-3xl shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#f0f1f8] pb-3">
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Delegate Marketing Operational Task
              </h2>
              <button onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1">
                <label>Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Verify Lasik newspaper clipping and send billing report"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Business Operating Unit</label>
                  <select
                    value={newTask.businessId}
                    onChange={(e) => setNewTask({ ...newTask, businessId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label>Assignee Name / Role</label>
                  <input
                    type="text"
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Priority SLA</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High (48h SLA)</option>
                    <option value="critical">Critical (Director Alert)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label>Strict Due Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Tomorrow, 5:00 PM"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="proofReq"
                  checked={newTask.proofRequired}
                  onChange={(e) => setNewTask({ ...newTask, proofRequired: e.target.checked })}
                  className="w-4 h-4 text-[#7065f0] rounded"
                />
                <label htmlFor="proofReq" className="text-slate-800">
                  Proof of Work Attachment Required to Complete
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#f0f1f8]">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Delegate Task
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROOF UPLOAD MODAL */}
      {proofModalTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md fluent-card p-6 bg-white rounded-3xl shadow-2xl space-y-4">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Submit Verified Proof of Work
            </h2>
            <p className="text-xs text-slate-500">
              Attach camp photo, newspaper clipping, or post URL to close task.
            </p>
            <div className="p-8 border-2 border-dashed border-indigo-200 bg-[#eff0fe]/30 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer">
              <UploadCloud className="w-8 h-8 text-[#7065f0]" />
              <span className="text-xs font-bold text-slate-800">
                Click to attach verified proof (JPG, PNG, PDF)
              </span>
              <span className="text-[10px] text-slate-400">Up to 25MB</span>
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#f0f1f8]">
              <Button variant="outline" onClick={() => setProofModalTask(null)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleUploadProof}>
                Verify & Complete Task
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
