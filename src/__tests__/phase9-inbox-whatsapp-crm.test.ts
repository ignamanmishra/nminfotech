import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 9 — Inbox, WhatsApp, GBP Reviews & CRM-Lite', () => {
  it('exposes inbox, contacts, leads, and WhatsApp server helpers', async () => {
    const svc = await import('@/services/saas/crmInboxService');
    expect(typeof svc.fetchInboxMessages).toBe('function');
    expect(typeof svc.replyToInboxMessage).toBe('function');
    expect(typeof svc.fetchContacts).toBe('function');
    expect(typeof svc.createContact).toBe('function');
    expect(typeof svc.fetchLeads).toBe('function');
    expect(typeof svc.createLead).toBe('function');
    expect(typeof svc.sendWhatsAppServerMessage).toBe('function');
  });

  it('wires /leads and /contacts in router.tsx and removes localStorage inbox', () => {
    const routerSrc = readFileSync(resolve(__dirname, '../app/router.tsx'), 'utf8');
    const inboxSrc = readFileSync(resolve(__dirname, '../modules/inbox/UnifiedInbox.tsx'), 'utf8');
    const waSrc = readFileSync(resolve(__dirname, '../modules/whatsapp/WhatsAppAutomationModule.tsx'), 'utf8');

    expect(routerSrc).toContain("path: '/leads'");
    expect(routerSrc).toContain("path: '/contacts'");
    expect(inboxSrc).not.toContain('nm_unified_inbox_');
    expect(waSrc).not.toContain('accessToken: waAccessToken.trim()');
  });
});
