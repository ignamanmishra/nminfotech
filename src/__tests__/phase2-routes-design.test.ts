import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../..');

describe('Phase 2 Route Fixes & Design System Checks', () => {
  it('router.tsx maps /integrations to IntegrationCenter and /automation to AutomationOverview', () => {
    const router = fs.readFileSync(path.join(ROOT, 'src/app/router.tsx'), 'utf8');
    expect(router).toContain("path: '/integrations'");
    expect(router).toContain('<IntegrationCenter />');
    expect(router).toContain("path: '/automation'");
    expect(router).toContain('<AutomationOverview />');
    expect(router).toContain("path: '/whatsapp'");
    expect(router).toContain('<WhatsAppAutomationModule />');
  });

  it('Button.tsx uses #5B5BF6 focus ring', () => {
    const btn = fs.readFileSync(path.join(ROOT, 'src/components/ui/Button.tsx'), 'utf8');
    expect(btn).toContain('focus:ring-[#5B5BF6]/30');
    expect(btn).not.toContain('focus:ring-emerald-500/30');
  });

  it('Sidebar.tsx and Topbar.tsx do not hardcode personal founder fallback names/emails', () => {
    const sidebar = fs.readFileSync(path.join(ROOT, 'src/layouts/Sidebar.tsx'), 'utf8');
    const topbar = fs.readFileSync(path.join(ROOT, 'src/layouts/Topbar.tsx'), 'utf8');
    expect(sidebar).not.toContain("'Naman Mishra'");
    expect(topbar).not.toContain("'Naman Mishra'");
    expect(topbar).not.toContain("'naman@namanmishra.in'");
    expect(sidebar).toContain("href: '/integrations'");
    expect(sidebar).toContain("href: '/notifications'");
    expect(sidebar).toContain("href: '/audit-logs'");
  });
});
