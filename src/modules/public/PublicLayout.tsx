import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Sparkles,
  Share2,
  Users,
  ShieldCheck,
  BarChart3,
  Workflow,
  Megaphone,
  Layers,
  Code2,
  Bell,
  FolderKanban,
  Building2,
  BookOpen,
  HelpCircle,
  Lock,
} from 'lucide-react';
import { RiavraLogo } from '@/components/ui/RiavraLogo';
import { CompanyRegistrationModal } from '@/modules/auth/CompanyRegistrationModal';
import { ScrollProgressBar } from '@/components/public/MotionPrimitives';

interface PublicLayoutProps {
  children: React.ReactNode;
}

const PRODUCT_MENU = [
  { label: 'Platform Overview', to: '/platform', desc: 'Unified multi-tenant architecture', icon: Layers, color: 'text-[#5B5BF6] bg-[#EEF0FF]' },
  { label: 'All Features', to: '/features', desc: 'Complete module directory', icon: Sparkles, color: 'text-[#7C3AED] bg-[#F3E8FF]' },
  { label: 'Product Tour', to: '/product-tour', desc: 'Interactive workspace walkthrough', icon: BarChart3, color: 'text-[#168BFA] bg-[#E0F2FE]' },
  { label: 'AI Automation', to: '/features/ai-studio', desc: 'Gemini-powered drafting & replies', icon: Sparkles, color: 'text-[#E83EBC] bg-[#FCE7F3]' },
  { label: 'Automation Builder', to: '/features/automation-builder', desc: 'Event-driven workflow rules', icon: Workflow, color: 'text-[#12BDEB] bg-[#E0F7FA]' },
  { label: 'CRM & Sales Management', to: '/features/crm', desc: 'Leads, contacts & pipeline', icon: Users, color: 'text-[#13B981] bg-[#ECFDF5]' },
  { label: 'Social Media Management', to: '/features/social-publishing', desc: 'FB, IG, YouTube & LinkedIn', icon: Share2, color: 'text-[#168BFA] bg-[#EFF6FF]' },
  { label: 'Campaign Management', to: '/features/campaigns', desc: 'Multi-channel campaign tracking', icon: Megaphone, color: 'text-[#F59E0B] bg-[#FEF3C7]' },
  { label: 'Content Studio', to: '/features/content-studio', desc: 'Drafts, media & scheduling', icon: BookOpen, color: 'text-[#5B5BF6] bg-[#EEF0FF]' },
  { label: 'Projects & Tasks', to: '/features/tasks', desc: 'Task boards & assignments', icon: FolderKanban, color: 'text-[#13B981] bg-[#ECFDF5]' },
  { label: 'Director Approval System', to: '/features/approvals', desc: 'Multi-level sign-off gates', icon: ShieldCheck, color: 'text-[#7C3AED] bg-[#F3E8FF]' },
  { label: 'API & Developer Platform', to: '/features/developer-api', desc: 'Webhooks, keys & Edge APIs', icon: Code2, color: 'text-[#0F172A] bg-[#F1F5F9]' },
];

const SOLUTIONS_MENU = [
  { label: 'Business Automation', to: '/solutions/businesses', desc: 'End-to-end operations' },
  { label: 'Marketing Automation', to: '/solutions/marketing', desc: 'Campaigns & social publishing' },
  { label: 'Sales Automation', to: '/solutions/sales', desc: 'CRM & lead conversion' },
  { label: 'Workflow Automation', to: '/solutions/workflow', desc: 'Approvals & task routing' },
  { label: 'Multi-Department', to: '/solutions/multi-department', desc: 'Unit-scoped workspaces' },
  { label: 'Healthcare', to: '/industries/healthcare', desc: 'Clinic & hospital teams' },
  { label: 'Marketing Agencies', to: '/industries/agencies', desc: 'Multi-client operations' },
  { label: 'Startups & SMBs', to: '/industries/startups', desc: 'Lean growth teams' },
  { label: 'Enterprises', to: '/industries/enterprises', desc: 'Governance & RLS isolation' },
];

const RESOURCES_MENU = [
  { label: 'Blog & Insights', to: '/resources/blog', icon: BookOpen },
  { label: 'Guides & Playbooks', to: '/resources/guides', icon: Layers },
  { label: 'Tutorials', to: '/resources/tutorials', icon: Sparkles },
  { label: 'Product Documentation', to: '/resources/docs', icon: Code2 },
  { label: 'Help Center', to: '/help', icon: HelpCircle },
  { label: 'FAQs', to: '/faq', icon: Bell },
  { label: 'Security & Privacy', to: '/security', icon: Lock },
];

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'product' | 'solutions' | 'resources' | null>(null);
  const [mobileSection, setMobileSection] = useState<'product' | 'solutions' | 'resources' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const isActive = (prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#0F172A] flex flex-col selection:bg-[#5B5BF6] selection:text-white">
      <ScrollProgressBar />

      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/90 border-b border-[#E6E8F0]/80 shadow-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 group">
            <RiavraLogo variant="dark" subtitle="Automation Cloud" />
          </Link>

          <nav ref={navRef} className="hidden lg:flex items-center gap-6 text-[14px] font-semibold text-[#5B647A]" aria-label="Public Navigation">
            {/* Product Mega Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((v) => (v === 'product' ? null : 'product'))}
                className={`inline-flex items-center gap-1 py-2 cursor-pointer transition-colors ${
                  openDropdown === 'product' || isActive('/features') || isActive('/platform')
                    ? 'text-[#5B5BF6]'
                    : 'hover:text-[#5B5BF6]'
                }`}
              >
                <span>Product</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'product' ? 'rotate-180' : ''}`} />
              </button>
              {openDropdown === 'product' && (
                <div className="riavra-dropdown-in absolute left-0 mt-2 w-[680px] rounded-3xl border border-[#E6E8F0] bg-white p-5 shadow-2xl shadow-[#5B5BF6]/10 z-50">
                  <div className="grid grid-cols-2 gap-2">
                    {PRODUCT_MENU.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-[#F6F7FB] transition-colors group"
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold text-[#0F172A] group-hover:text-[#5B5BF6]">{item.label}</p>
                            <p className="text-[11px] text-[#5B647A]">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Solutions Mega Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((v) => (v === 'solutions' ? null : 'solutions'))}
                className={`inline-flex items-center gap-1 py-2 cursor-pointer transition-colors ${
                  openDropdown === 'solutions' || isActive('/solutions') || isActive('/industries')
                    ? 'text-[#5B5BF6]'
                    : 'hover:text-[#5B5BF6]'
                }`}
              >
                <span>Solutions</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'solutions' ? 'rotate-180' : ''}`} />
              </button>
              {openDropdown === 'solutions' && (
                <div className="riavra-dropdown-in absolute left-0 mt-2 w-[460px] rounded-3xl border border-[#E6E8F0] bg-white p-4 shadow-2xl shadow-[#5B5BF6]/10 z-50 grid grid-cols-2 gap-1.5">
                  {SOLUTIONS_MENU.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenDropdown(null)}
                      className="p-2.5 rounded-xl hover:bg-[#F6F7FB] transition-colors group"
                    >
                      <p className="text-[13px] font-bold text-[#0F172A] group-hover:text-[#5B5BF6]">{item.label}</p>
                      <p className="text-[11px] text-[#5B647A]">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/pricing" className={`py-2 transition-colors ${isActive('/pricing') ? 'text-[#5B5BF6]' : 'hover:text-[#5B5BF6]'}`}>
              Pricing
            </Link>

            {/* Resources Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((v) => (v === 'resources' ? null : 'resources'))}
                className={`inline-flex items-center gap-1 py-2 cursor-pointer transition-colors ${
                  openDropdown === 'resources' || isActive('/resources') || isActive('/faq') || isActive('/help')
                    ? 'text-[#5B5BF6]'
                    : 'hover:text-[#5B5BF6]'
                }`}
              >
                <span>Resources</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'resources' ? 'rotate-180' : ''}`} />
              </button>
              {openDropdown === 'resources' && (
                <div className="riavra-dropdown-in absolute left-0 mt-2 w-60 rounded-2xl border border-[#E6E8F0] bg-white p-2 shadow-2xl shadow-[#5B5BF6]/10 z-50 space-y-0.5">
                  {RESOURCES_MENU.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#0F172A] hover:bg-[#EEF0FF] hover:text-[#5B5BF6]"
                      >
                        <Icon className="w-4 h-4 text-[#5B5BF6]" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <Link to="/about" className={`py-2 transition-colors ${isActive('/about') ? 'text-[#5B5BF6]' : 'hover:text-[#5B5BF6]'}`}>
              About
            </Link>
            <Link to="/contact" className={`py-2 transition-colors ${isActive('/contact') ? 'text-[#5B5BF6]' : 'hover:text-[#5B5BF6]'}`}>
              Contact
            </Link>
          </nav>

          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              to="/login"
              className="h-10 px-4 rounded-xl border border-[#E6E8F0] text-[13px] font-semibold text-[#0F172A] hover:bg-[#EEF0FF] hover:border-[#5B5BF6]/30 inline-flex items-center transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#7C3AED] text-[13px] font-semibold text-white hover:shadow-lg hover:shadow-[#5B5BF6]/25 hover:-translate-y-0.5 inline-flex items-center gap-1.5 transition-all"
            >
              <span>Get Started</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-[#E6E8F0] text-[#0F172A] hover:bg-[#EEF0FF] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E6E8F0] bg-white px-4 py-4 space-y-2 max-h-[80vh] overflow-y-auto riavra-dropdown-in">
            <button
              type="button"
              onClick={() => setMobileSection((s) => (s === 'product' ? null : 'product'))}
              className="w-full flex items-center justify-between py-2.5 text-[14px] font-bold text-[#0F172A]"
            >
              <span>Product</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'product' ? 'rotate-180' : ''}`} />
            </button>
            {mobileSection === 'product' && (
              <div className="pl-3 space-y-1 pb-2">
                {PRODUCT_MENU.map((item) => (
                  <Link key={item.to} to={item.to} className="block py-1.5 text-[13px] text-[#5B647A] hover:text-[#5B5BF6]">
                    {item.label}
                  </Link>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileSection((s) => (s === 'solutions' ? null : 'solutions'))}
              className="w-full flex items-center justify-between py-2.5 text-[14px] font-bold text-[#0F172A]"
            >
              <span>Solutions &amp; Industries</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'solutions' ? 'rotate-180' : ''}`} />
            </button>
            {mobileSection === 'solutions' && (
              <div className="pl-3 space-y-1 pb-2">
                {SOLUTIONS_MENU.map((item) => (
                  <Link key={item.to} to={item.to} className="block py-1.5 text-[13px] text-[#5B647A] hover:text-[#5B5BF6]">
                    {item.label}
                  </Link>
                ))}
              </div>
            )}

            <Link to="/pricing" className="block py-2.5 text-[14px] font-bold text-[#0F172A]">Pricing</Link>
            <Link to="/about" className="block py-2.5 text-[14px] font-bold text-[#0F172A]">About RIAVRA</Link>
            <Link to="/faq" className="block py-2.5 text-[14px] font-bold text-[#0F172A]">FAQs</Link>
            <Link to="/contact" className="block py-2.5 text-[14px] font-bold text-[#0F172A]">Contact</Link>

            <div className="pt-3 border-t border-[#E6E8F0] flex flex-col gap-2">
              <Link to="/login" className="h-10 rounded-xl border border-[#E6E8F0] text-center leading-10 text-[13px] font-semibold text-[#0F172A]">
                Sign In
              </Link>
              <Link to="/register" className="h-10 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#7C3AED] text-center leading-10 text-[13px] font-semibold text-white">
                Get Started Free
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Rich Multi-Column Footer */}
      <footer className="bg-[#0F172A] text-white border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <RiavraLogo variant="light" subtitle="Automation Cloud" />
              <p className="text-[13px] text-indigo-200/80 leading-relaxed max-w-sm">
                Independent multi-tenant SaaS platform unifying AI automation, social media publishing, CRM pipelines, campaign tracking, and Director approval workflows.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-[12px] text-indigo-100">
                <Building2 className="w-3.5 h-3.5 text-[#12BDEB]" />
                <span>Managed by Naman Mishra</span>
              </div>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-indigo-300 mb-3">Product</h3>
              <ul className="space-y-2 text-[13px] text-indigo-100/80">
                <li><Link to="/platform" className="hover:text-white">Platform Overview</Link></li>
                <li><Link to="/features" className="hover:text-white">All Features</Link></li>
                <li><Link to="/product-tour" className="hover:text-white">Product Tour</Link></li>
                <li><Link to="/features/ai-studio" className="hover:text-white">AI Automation</Link></li>
                <li><Link to="/features/social-publishing" className="hover:text-white">Social Media</Link></li>
                <li><Link to="/features/approvals" className="hover:text-white">Director Approvals</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-indigo-300 mb-3">Solutions</h3>
              <ul className="space-y-2 text-[13px] text-indigo-100/80">
                <li><Link to="/solutions/businesses" className="hover:text-white">Business Automation</Link></li>
                <li><Link to="/solutions/marketing" className="hover:text-white">Marketing Automation</Link></li>
                <li><Link to="/solutions/sales" className="hover:text-white">Sales Automation</Link></li>
                <li><Link to="/industries/healthcare" className="hover:text-white">Healthcare</Link></li>
                <li><Link to="/industries/agencies" className="hover:text-white">Marketing Agencies</Link></li>
                <li><Link to="/industries/enterprises" className="hover:text-white">Enterprises</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-indigo-300 mb-3">Resources</h3>
              <ul className="space-y-2 text-[13px] text-indigo-100/80">
                <li><Link to="/resources/blog" className="hover:text-white">Blog</Link></li>
                <li><Link to="/resources/guides" className="hover:text-white">Guides</Link></li>
                <li><Link to="/resources/tutorials" className="hover:text-white">Tutorials</Link></li>
                <li><Link to="/resources/docs" className="hover:text-white">Documentation</Link></li>
                <li><Link to="/help" className="hover:text-white">Help Center</Link></li>
                <li><Link to="/faq" className="hover:text-white">FAQs</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-indigo-300 mb-3">Company &amp; Legal</h3>
              <ul className="space-y-2 text-[13px] text-indigo-100/80">
                <li><Link to="/about" className="hover:text-white">About RIAVRA</Link></li>
                <li><Link to="/pricing" className="hover:text-white">Pricing</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact Sales</Link></li>
                <li><Link to="/security" className="hover:text-white">Security</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
                <li><Link to="/cookies" className="hover:text-white">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-indigo-200/70">
            <p>&copy; {new Date().getFullYear()} RIAVRA Automation Cloud. All rights reserved.</p>
            <p className="font-semibold text-indigo-100">Managed by Naman Mishra</p>
          </div>
        </div>
      </footer>

      {regModalOpen && <CompanyRegistrationModal open={regModalOpen} onClose={() => setRegModalOpen(false)} />}
    </div>
  );
};
