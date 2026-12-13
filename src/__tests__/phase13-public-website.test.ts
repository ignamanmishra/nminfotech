import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 13 — Public Website & Brand Experience', () => {
  it('uses #5B5BF6 brand tokens and backend fetchPlans in LandingPage', () => {
    const landingSrc = readFileSync(
      resolve(__dirname, '../modules/public/LandingPage.tsx'),
      'utf8'
    );
    const layoutSrc = readFileSync(
      resolve(__dirname, '../modules/public/PublicLayout.tsx'),
      'utf8'
    );

    expect(landingSrc).toContain('#5B5BF6');
    expect(landingSrc).toContain('fetchPlans');
    expect(landingSrc).not.toContain('emerald-600');
    expect(layoutSrc).toContain('#5B5BF6');
  });

  it('wires all Phase 13 public routes in router.tsx', () => {
    const routerSrc = readFileSync(resolve(__dirname, '../app/router.tsx'), 'utf8');
    const requiredRoutes = [
      "path: '/'",
      "path: '/features'",
      "path: '/features/:slug'",
      "path: '/solutions/:slug'",
      "path: '/platform/integrations'",
      "path: '/about'",
      "path: '/contact'",
      "path: '/security'",
      "path: '/cookies'",
      "path: '/help'",
      "path: '/pricing'",
    ];

    for (const r of requiredRoutes) {
      expect(routerSrc).toContain(r);
    }
  });
});
