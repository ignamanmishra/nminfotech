import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  Plus,
  Users,
  Calendar,
  Building,
  UploadCloud,
  CheckCircle2,
  MapPin,
  FileCheck,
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

const INITIAL_CAMPS: CampItem[] = [
  {
    id: 'camp-1',
    name: 'Bhopal Rural Mega Eye & Cataract Screening',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    type: 'Cataract & Refraction',
    location: 'Berasia Community Center, Bhopal District',
    doctorName: 'Dr. Neha Sharma & Retinal Team',
    date: 'Nov 24, 2026',
    expectedAttendance: 250,
    actualAttendance: 310,
    patientsScreened: 285,
    leadsGenerated: 46,
    expense: 28500,
    status: 'proof_pending',
    proofUploaded: false,
  },
  {
    id: 'camp-2',
    name: 'Antenatal Wellness & Free Ultrasound Camp',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    type: 'Maternity Care',
    location: 'Mandideep Industrial Colony, Hub',
    doctorName: 'Dr. Sunita Patel (Gynae)',
    date: 'Nov 20, 2026',
    expectedAttendance: 150,
    actualAttendance: 178,
    patientsScreened: 165,
    leadsGenerated: 38,
    expense: 22000,
    status: 'completed',
    proofUploaded: true,
  },
  {
    id: 'camp-3',
    name: 'Skin Laser & Anti-Acne Free Consultation Camp',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic',
    type: 'Dermatology',
    location: 'Arera Colony Senior Club',
    doctorName: 'Dr. Vivek Verma (Derma)',
    date: 'Dec 05, 2026',
    expectedAttendance: 120,
    actualAttendance: 0,
    patientsScreened: 0,
    leadsGenerated: 0,
    expense: 15000,
    status: 'approved',
    proofUploaded: false,
  },
];

export const CampsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses } = useBusiness();
  const [camps, setCamps] = useState<CampItem[]>(INITIAL_CAMPS);
  const [proofCamp, setProofCamp] = useState<CampItem | null>(null);

  const filteredCamps = camps.filter(
    (c) => isAllBusinesses || c.businessId === selectedBusinessId
  );

  const totalPatients = filteredCamps.reduce((acc, c) => acc + c.patientsScreened, 0);
  const totalLeads = filteredCamps.reduce((acc, c) => acc + c.leadsGenerated, 0);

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
        <Button variant="primary" size="md" onClick={() => alert('New Camp Form')}>
          <Plus className="w-4 h-4 mr-1.5" />
          Schedule New Medical Camp
        </Button>
      }
    >
      {/* SUMMARY STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="fluent-card p-5 bg-white border border-[#f0f1f8] flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Screened Patients
            </span>
            <div className="text-3xl font-black text-slate-900 font-mono mt-1">
              {totalPatients}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#3bb7b8] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="fluent-card p-5 bg-white border border-[#f0f1f8] flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Hospital Inbound Conversions
            </span>
            <div className="text-3xl font-black text-[#7065f0] font-mono mt-1">
              {totalLeads} Leads
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center">
            <FileCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="fluent-card p-5 bg-white border border-[#f0f1f8] flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Proof Verification Status
            </span>
            <div className="text-sm font-black text-slate-800 mt-1 flex items-center gap-2">
              <span className="text-emerald-600 font-bold">1 Verified</span> •{' '}
              <span className="text-rose-600 font-bold">1 Pending Proof</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* CAMPS LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {filteredCamps.map((camp) => (
          <Card key={camp.id} hover className="flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0]">
                  {camp.type}
                </span>
                <Badge
                  variant={
                    camp.status === 'completed'
                      ? 'success'
                      : camp.status === 'proof_pending'
                      ? 'danger'
                      : 'warning'
                  }
                  size="sm"
                >
                  {camp.status.toUpperCase().replace('_', ' ')}
                </Badge>
              </div>

              <h3 className="font-black text-slate-900 text-sm tracking-tight leading-snug">
                {camp.name}
              </h3>

              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Building className="w-3.5 h-3.5 text-[#7065f0]" />
                  <span>{camp.businessName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{camp.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Lead Doctor: <strong>{camp.doctorName}</strong></span>
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="p-3 rounded-2xl bg-[#f8fafc] border border-[#f0f1f8] grid grid-cols-2 gap-2 text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Attendance</span>
                <span className="font-bold text-slate-900">{camp.actualAttendance || camp.expectedAttendance}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Leads Captured</span>
                <span className="font-bold text-[#7065f0]">{camp.leadsGenerated}</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-[#f0f1f8]">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {camp.date}
              </span>

              {camp.proofUploaded ? (
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Proof Verified
                </span>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setProofCamp(camp)}
                >
                  Upload Proof
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* PROOF UPLOAD MODAL */}
      {proofCamp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md fluent-card p-6 bg-white rounded-3xl shadow-2xl space-y-4">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Verify Medical Camp Proof of Work
            </h2>
            <p className="text-xs text-slate-500">
              Upload photos of doctor consultations, patient registrations, and banners.
            </p>
            <div className="p-8 border-2 border-dashed border-[#7065f0]/30 bg-[#eff0fe]/30 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer">
              <UploadCloud className="w-8 h-8 text-[#7065f0]" />
              <span className="text-xs font-bold text-slate-800">
                Click to attach camp gallery (JPG/PNG)
              </span>
              <span className="text-[10px] text-slate-400">Up to 50MB</span>
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#f0f1f8]">
              <Button variant="outline" onClick={() => setProofCamp(null)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleVerifyProof}>
                Approve & Mark Verified
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
