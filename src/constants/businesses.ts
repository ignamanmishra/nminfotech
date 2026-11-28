import { Business } from '@/types';

export const INITIAL_BUSINESSES: Business[] = [
  {
    id: 'sbh-women',
    name: 'SBH Women Hospital',
    code: 'SWH',
    description: 'Obstetrics, Gynecology, Fertility & Pediatric Care',
    color: '#EC4899', // Pink
    badgeBg: 'bg-pink-500/10 border-pink-500/20',
    badgeText: 'text-pink-400',
    isActive: true,
  },
  {
    id: 'sbh-eye',
    name: 'SBH Eye Hospital',
    code: 'SEH',
    description: 'Ophthalmology, Cataract, Lasik & Retinal Surgery',
    color: '#06B6D4', // Cyan
    badgeBg: 'bg-cyan-500/10 border-cyan-500/20',
    badgeText: 'text-cyan-400',
    isActive: true,
  },
  {
    id: 'sbh-skin',
    name: 'SBH Skin Clinic',
    code: 'SSC',
    description: 'Dermatology, Cosmetology & Laser Therapy',
    color: '#8B5CF6', // Purple
    badgeBg: 'bg-purple-500/10 border-purple-500/20',
    badgeText: 'text-purple-400',
    isActive: true,
  },
  {
    id: 'sbh-medibeauty',
    name: 'SBH Medibeauty / Salon',
    code: 'SMS',
    description: 'Aesthetic Wellness, Anti-Aging & Medispa',
    color: '#F59E0B', // Amber
    badgeBg: 'bg-amber-500/10 border-amber-500/20',
    badgeText: 'text-amber-400',
    isActive: true,
  },
];
