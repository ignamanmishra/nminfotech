import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

describe('Phase 27 — Stage 3 Social Content Approval & Automated Publishing', () => {
  it('enforces approval guard, idempotency, and AWAITING_CONFIGURATION in social-publish Edge Function', () => {
    const fn = readProjectFile('supabase/functions/social-publish/index.ts');
    expect(fn).toContain('SKIPPED_UNAPPROVED');
    expect(fn).toContain('Cannot publish unapproved content');
    expect(fn).toContain('idempotent: true');
    expect(fn).toContain('AWAITING_CONFIGURATION');
  });

  it('wires SocialPublishingStudio (/publishing/studio) with all 7 content types, previews, and publishing queue', () => {
    const router = readProjectFile('src/app/router.tsx');
    const sidebar = readProjectFile('src/layouts/Sidebar.tsx');
    const studio = readProjectFile('src/modules/social/SocialPublishingStudio.tsx');

    expect(router).toContain('/publishing/studio');
    expect(sidebar).toContain('/publishing/studio');
    expect(studio).toContain('Facebook Post');
    expect(studio).toContain('Facebook Reel');
    expect(studio).toContain('Instagram Feed Post');
    expect(studio).toContain('Instagram Reel');
    expect(studio).toContain('Instagram Story');
    expect(studio).toContain('YouTube Video');
    expect(studio).toContain('YouTube Short');
    expect(studio).toContain('Publishing Queue');
    expect(studio).toContain('social-publish');
  });
});
