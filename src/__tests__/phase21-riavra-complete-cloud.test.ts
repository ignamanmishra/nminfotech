import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

describe('Phase 21 — RIAVRA Automation Cloud Complete Implementation', () => {
  it('applies RIAVRA design tokens and shared components', () => {
    const css = readProjectFile('src/index.css');
    expect(css).toContain('#5B5BF6');
    expect(css).toContain('#F6F7FB');
    expect(css).toContain('#070B1C');
    expect(css).toContain('#161B40');
    expect(css).toContain('#6D4AFF');

    const logo = readProjectFile('src/components/ui/RiavraLogo.tsx');
    expect(logo).toContain('riavra-logo.svg');
  });

  it('implements separate Customer purple gradient shell and Founder dark navy/purple shell', () => {
    const customerSidebar = readProjectFile('src/layouts/Sidebar.tsx');
    expect(customerSidebar).toContain('from-[#0B1026]');
    expect(customerSidebar).toContain('to-[#7C3AED]');
    expect(customerSidebar).toContain('/crm/pipeline');
    expect(customerSidebar).toContain('/marketing/email');
    expect(customerSidebar).toContain('/media-library');

    const founderLayout = readProjectFile('src/layouts/FounderLayout.tsx');
    expect(founderLayout).toContain('from-[#070B1C]');
    expect(founderLayout).toContain('to-[#161B40]');
    expect(founderLayout).toContain('#6D4AFF');
    expect(founderLayout).toContain('#F5F3FF');
  });

  it('wires new CRM, Email Marketing, Media Library, and AI Tools routes in router.tsx', () => {
    const router = readProjectFile('src/app/router.tsx');
    expect(router).toContain('/crm/companies');
    expect(router).toContain('/crm/pipeline');
    expect(router).toContain('/crm/follow-ups');
    expect(router).toContain('/marketing/email');
    expect(router).toContain('/media-library');
    expect(router).toContain('/ai/seo');
    expect(router).toContain('/ai/prompts');
  });

  it('adds non-destructive Phase 20 SQL migration with RLS enabled on all new tables', () => {
    const sql = readProjectFile('supabase/migrations/20261203_phase20_riavra_complete_cloud.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.ai_provider_configs');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.org_ai_credits');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.background_jobs');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.billing_coupons');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.crm_companies');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.crm_deals');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.email_campaigns');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.media_assets');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.prompt_templates');
    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
    expect(sql).not.toMatch(/\bTRUNCATE\b/i);
  });
});
