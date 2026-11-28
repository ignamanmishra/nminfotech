import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  Newspaper,
  Calendar,
  Building,
  Plus,
} from 'lucide-react';

interface NewspaperAdItem {
  id: string;
  newspaperName: string;
  edition: string;
  businessId: string;
  businessName: string;
  adSize: string;
  publicationDate: string;
  rate: number;
  paymentStatus: 'paid' | 'pending';
  clippingProofVerified: boolean;
}

const INITIAL_ADS: NewspaperAdItem[] = [
  {
    id: 'ad-1',
    newspaperName: 'Dainik Bhaskar',
    edition: 'Bhopal City Main (Front Half Page)',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    adSize: '16cm x 25cm (Color)',
    publicationDate: 'Nov 22, 2026',
    rate: 110000,
    paymentStatus: 'paid',
    clippingProofVerified: true,
  },
  {
    id: 'ad-2',
    newspaperName: 'Patrika',
    edition: 'Bhopal District + Sehore Pullout',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    adSize: '12cm x 16cm (Quarter Page)',
    publicationDate: 'Nov 29, 2026',
    rate: 65000,
    paymentStatus: 'pending',
    clippingProofVerified: false,
  },
];

export const NewspaperAdsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses } = useBusiness();
  const [ads] = useState<NewspaperAdItem[]>(INITIAL_ADS);

  const filteredAds = ads.filter(
    (a) => isAllBusinesses || a.businessId === selectedBusinessId
  );

  return (
    <PageContainer
      title="Newspaper Advertisements & Print Audits"
      subtitle="Print Insertion Schedule, Publication Reminders & Clipping Proof Verifications"
      actions={
        <Button variant="primary" size="md" onClick={() => alert('Book New Print Insertion')}>
          <Plus className="w-4 h-4 mr-1.5" />
          Book Print Ad
        </Button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAds.map((ad) => (
          <Card key={ad.id} hover className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#f0f1f8]">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-[#7065f0]" />
                <h3 className="font-black text-slate-900 text-sm">{ad.newspaperName}</h3>
              </div>
              <Badge variant={ad.clippingProofVerified ? 'success' : 'warning'} size="sm">
                {ad.clippingProofVerified ? 'CLIPPING VERIFIED' : 'PROOF PENDING'}
              </Badge>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Building className="w-3.5 h-3.5 text-[#7065f0]" />
                <span>{ad.businessName}</span>
              </div>
              <div>Edition: <strong className="text-slate-800">{ad.edition}</strong></div>
              <div>Ad Specification: <strong className="text-slate-800">{ad.adSize}</strong></div>
              <div className="font-mono text-slate-900 font-bold">
                Rate: ₹{ad.rate.toLocaleString('en-IN')} ({ad.paymentStatus.toUpperCase()})
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#f0f1f8]">
              <span className="text-xs text-slate-500 font-bold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published: {ad.publicationDate}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => alert('Inspecting digital newspaper clipping archive.')}
              >
                Inspect Clipping
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
};
