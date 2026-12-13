import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 10 — AI Studio (Google Gemini Gateway)', () => {
  it('exposes server-side Gemini gateway and brand profile helpers', async () => {
    const svc = await import('@/services/saas/geminiStudioService');
    expect(typeof svc.runGeminiOrchestrator).toBe('function');
    expect(typeof svc.fetchBrandProfile).toBe('function');
    expect(typeof svc.saveBrandProfile).toBe('function');
    expect(typeof svc.fetchAiUsageLedger).toBe('function');
  });

  it('routes AiAssistantModule through ai-orchestrator without localStorage', () => {
    const assistantSrc = readFileSync(
      resolve(__dirname, '../modules/ai-assistant/AiAssistantModule.tsx'),
      'utf8'
    );
    expect(assistantSrc).toContain('runGeminiOrchestrator');
    expect(assistantSrc).not.toContain('localStorage.getItem');
  });

  it('reads GEMINI_API_KEY strictly on the server in ai-orchestrator', () => {
    const fnSrc = readFileSync(
      resolve(__dirname, '../../supabase/functions/ai-orchestrator/index.ts'),
      'utf8'
    );
    expect(fnSrc).toContain("Deno.env.get('GEMINI_API_KEY')");
    expect(fnSrc).toContain('ai_usage_ledger');
  });
});
