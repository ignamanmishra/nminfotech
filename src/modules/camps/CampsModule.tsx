import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  Plus,
  Users,
  MapPin,
  Calendar,
  UserCheck,
  CheckCircle2,
  Upload,
  FileCheck,
  Building,
  Trash2,
  Sparkles,
} from 'lucide-react';

interface CampItem {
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

export const CampsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const [camps, setCamps] = useState<CampItem[]>([]);
  const [proofCamp, setProofCamp] = useState<CampItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [formCamp, setFormCamp] = useState({
    name: '',
    businessId: businesses[0]?.id || 'sbh-women',
    type: 'Free Health Screening',
    location: '',
    doctorName: '',
    date: new Date().toISOString().split('T')[0],
    expectedAttendance: 150,
    expense: 20000,
  });

  const filteredCamps = camps.filter(
    (c) => isAllBusinesses || c.businessId === selectedBusinessId
  );

  const totalPatients = filteredCamps.reduce((acc, c) => acc + c.patientsScreened, 0);
  const totalLeads = filteredCamps.reduce((acc, c) => acc + c.leadsGenerated, 0);

  const handleCreateCamp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCamp.name) return;

    const matched = businesses.find((b) => b.id === formCamp.businessId);

    const newCamp: CampItem = {
      id: `camp-${Date.now()}`,
      name: formCamp.name,
      businessId: formCamp.businessId,
      businessName: matched?.name || 'Hospital Unit',
      type: formCamp.type,
      location: formCamp.location || 'Central Location',
      doctorName: formCamp.doctorName || 'Senior Consultant',
      date: formCamp.date,
      expectedAttendance: Number(formCamp.expectedAttendance),
      actualAttendance: 0,
      patientsScreened: 0,
      leadsGenerated: 0,
      expense: Number(formCamp.expense),
      status: 'approved',
      proofUploaded: false,
    };

    setCamps((prev) => [newCamp, ...prev]);
    setIsCreateModalOpen(false);
    setFormCamp({
      name: '',
      businessId: businesses[0]?.id || 'sbh-women',
      type: 'Free Health Screening',
      location: '',
      doctorName: '',
      date: new Date().toISOString().split('T')[0],
      expectedAttendance: 150,
      expense: 20000,
    });
  };

  const handleDeleteCamp = (id: string) => {
    if (confirm('Delete this medical camp record?')) {
      setCamps((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleVerifyProof = () => {
    if (!proofCamp) return;
    setCamps(
      camps.map((c) =>
        c.id === proofCamp.id
          ? { ...c, proofUploaded: true, status: 'completed' }
          : c
      )
    );
    setProofCamp(null);
    alert('Camp attendance sheet & doctor consultation photos verified!');
  };

  return (
    <PageContainer
      title="Medical Camps & Outreach Activations"
      subtitle="Rural & Urban Health Camps, Doctor Allocations & Verified Attendance Records"
      actions={
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Schedule New Medical Camp
        </Button>
      }
    >
      {/* SUMMARY STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="fluent-card p-4 bg-white border border-[#f0f1f8] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Screened Patients
            </span>
            <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
              {totalPatients}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#3bb7b8] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="fluent-card p-4 bg-white border border-[#f0f1f8] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Hospital Inbound Conversions
            </span>
            <div className="text-2xl font-black text-[#7065f0] font-mono mt-0.5">
              {totalLeads} Leads
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center">
            <FileCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="fluent-card p-4 bg-white border border-[#f0f1f8] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Active Medical Camps
            </span>
            <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
              {filteredCamps.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* CAMPS LIST */}
      <div className="space-y-4">
        {filteredCamps.length === 0 ? (
          <div className="fluent-card p-12 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 text-[#7065f0] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              No Medical Camps in Database
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Your database is fresh and clean. Click below to schedule your first rural or urban medical camp!
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-2"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Schedule First Camp
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {filteredCamps.map((camp) => (
              <Card key={camp.id} hover className="flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0]">
                      {camp.type}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant={camp.proofUploaded ? 'success' : 'warning'}
                        size="sm"
                      >
                        {camp.proofUploaded ? 'PROOF VERIFIED' : 'PROOF PENDING'}
                      </Badge>
                      <button
                        onClick={() => handleDeleteCamp(camp.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        title="Delete Camp"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-black text-slate-900 text-sm tracking-tight leading-tight">
                    {camp.name}
                  </h3>

                  <div className="space-y-1.5 text-xs text-slate-600 font-medium">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Building className="w-3.5 h-3.5 text-[#7065f0]" />
                      <span>{camp.businessName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{camp.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span>{camp.doctorName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{camp.date}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#f0f1f8] flex items-center justify-between text-xs">
                  <div className="text-slate-500 font-semibold">
                    Expense: <strong className="text-slate-900">₹{camp.expense.toLocaleString('en-IN')}</strong>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setProofCamp(camp)}
                    className="flex items-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Proof</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* CREATE CAMP MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Schedule Medical Camp</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCamp} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">Camp Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free Cataract Screening & Laser Camp"
                  value={formCamp.name}
                  onChange={(e) => setFormCamp({ ...formCamp, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Hospital Unit</label>
                  <select
                    value={formCamp.businessId}
                    onChange={(e) => setFormCamp({ ...formCamp, businessId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Camp Category</label>
                  <input
                    type="text"
                    value={formCamp.type}
                    onChange={(e) => setFormCamp({ ...formCamp, type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">Location / Venue</label>
                <input
                  type="text"
                  placeholder="e.g. Berasia Community Health Center"
                  value={formCamp.location}
                  onChange={(e) => setFormCamp({ ...formCamp, location: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Doctor In-Charge</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Neha Sharma"
                    value={formCamp.doctorName}
                    onChange={(e) => setFormCamp({ ...formCamp, doctorName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block mb-1">Event Date</label>
                  <input
                    type="date"
                    value={formCamp.date}
                    onChange={(e) => setFormCamp({ ...formCamp, date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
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
                  Schedule Camp
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROOF UPLOAD MODAL */}
      {proofCamp && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Upload Verified Proof Photos</h3>
              <button
                onClick={() => setProofCamp(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Upload patient registration sheets, banner photos, and doctor consultation proof for{' '}
              <strong>{proofCamp.name}</strong>.
            </p>

            <div className="p-8 border-2 border-dashed border-indigo-200 rounded-2xl bg-indigo-50/30 text-center space-y-2">
              <Upload className="w-8 h-8 text-[#7065f0] mx-auto" />
              <div className="text-xs font-bold text-slate-700">Drop attendance sheets or photos here</div>
              <div className="text-[10px] text-slate-400">JPG, PNG, or PDF up to 25MB</div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setProofCamp(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleVerifyProof}>
                Submit for Verification
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
