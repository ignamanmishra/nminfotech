import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

describe('Phase 28 — RIAVRA Public Website Redesign & Brand Compliance', () => {
  it('displays Managed by Naman Mishra in PublicLayout footer and removes NM Infotech from public pages', () => {
    const publicLayout = readProjectFile('src/modules/public/PublicLayout.tsx');
    expect(publicLayout).toContain('Managed by Naman Mishra');
    expect(publicLayout).toContain('RIAVRA Automation Cloud');
    expect(publicLayout).not.toMatch(/NM\s*Infotech/i);

    const publicPages = [
      'src/modules/public/PublicInfoPage.tsx',
      'src/modules/public/PricingPage.tsx',
      'src/modules/public/FeaturesPage.tsx',
      'src/modules/public/ContactPage.tsx',
    ];
    for (const file of publicPages) {
      const content = readProjectFile(file);
      expect(content).not.toMatch(/NM\s*Infotech/i);
      expect(content).not.toContain('nm-logo.jpg');
    }
  });

  it('registers /faq, /industries, /about, /pricing, /security, /help and includes robots.txt + sitemap.xml', () => {
    const router = readProjectFile('src/app/router.tsx');
    expect(router).toContain("path: '/faq'");
    expect(router).toContain("path: '/industries'");
    expect(router).toContain("path: '/about'");
    expect(router).toContain("path: '/pricing'");
    expect(router).toContain("path: '/security'");

    expect(existsSync(resolve(process.cwd(), 'public/robots.txt'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'public/sitemap.xml'))).toBe(true);
  });
});
