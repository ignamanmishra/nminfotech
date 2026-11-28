import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  MapPin,
  Building,
  CheckCircle2,
  Plus,
} from 'lucide-react';

interface HoardingItem {
  id: string;
  name: string;
  businessId: string;
  businessName: string;
  location: string;
  size: string;
  vendor: string;
  monthlyCost: number;
  renewalDate: string;
  status: 'active' | 'expiring_soon' | 'pending_artwork';
  proofUploaded: boolean;
}

const INITIAL_HOARDINGS: HoardingItem[] = [
  {
    id: 'hrd-1',
    name: 'VIP Road Airport Highway Billboard',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    location: 'VIP Road Overbridge, North Face',
    size: '40ft x 20ft (Frontlit)',
    vendor: 'Apex Outdoor Media',
    monthlyCost: 45000,
    renewalDate: 'Dec 05, 2026',
    status: 'expiring_soon',
    proofUploaded: true,
  },
  {
    id: 'hrd-2',
    name: 'MP Nagar Zone 1 Commercial Hub Gantry',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    location: 'Chetak Bridge Crossing, MP Nagar',
    size: '30ft x 15ft (Backlit)',
    vendor: 'Dainik Ads Agency',
    monthlyCost: 38000,
    renewalDate: 'Jan 15, 2027',
    status: 'active',
    proofUploaded: true,
  },
  {
    id: 'hrd-3',
    name: 'Hoshangabad Road Mall Junction Hoarding',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic',
    location: 'Opposite Aura Mall',
    size: '25ft x 12ft (Frontlit)',
    vendor: 'City Signs Bhopal',
    monthlyCost: 28000,
    renewalDate: 'Jan 30, 2027',
    status: 'active',
    proofUploaded: true,
  },
];

export const HoardingsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses } = useBusiness();
  const [hoardings] = useState<HoardingItem[]>(INITIAL_HOARDINGS);

  const filteredHoardings = hoardings.filter(
    (h) => isAllBusinesses || h.businessId === selectedBusinessId
  );

  return (
    <PageContainer
      title="Hoardings & Outdoor Media Asset Management"
      subtitle="Location Tracking, Vendor SLA Contracts, Renewal Timers & Photo Proof Audits"
      actions={
        <Button variant="primary" size="md" onClick={() => alert('Add Hoarding Contract')}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Hoarding Site
        </Button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHoardings.map((h) => (
          <Card key={h.id} hover className="space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge
                  variant={h.status === 'expiring_soon' ? 'danger' : 'success'}
                  size="sm"
                >
                  {h.status === 'expiring_soon' ? 'EXPIRING IN 7 DAYS' : 'ACTIVE SITE'}
                </Badge>
                <span className="text-[10px] font-mono text-slate-400">{h.size}</span>
              </div>
              <h3 className="font-black text-slate-900 text-sm tracking-tight">
                {h.name}
              </h3>
              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Building className="w-3.5 h-3.5 text-[#7065f0]" />
                  <span>{h.businessName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{h.location}</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#f8fafc] border border-[#f0f1f8] flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Monthly Rent</span>
                <span className="font-bold text-slate-900">₹{h.monthlyCost.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase">Renewal Due</span>
                <span className="font-bold text-rose-600">{h.renewalDate}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#f0f1f8]">
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Proof Installed
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => alert(`Reviewing Contract with ${h.vendor}`)}
              >
                Contract Details
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
};
