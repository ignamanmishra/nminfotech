import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 8 — Social Publishing, Calendar & Approvals', () => {
  it('exposes durable publishing and approval helpers in publishingService', async () => {
    const svc = await import('@/services/saas/publishingService');
    expect(typeof svc.fetchApprovals).toBe('function');
    expect(typeof svc.submitForApproval).toBe('function');
    expect(typeof svc.decideApproval).toBe('function');
    expect(typeof svc.enqueuePublishJob).toBe('function');
    expect(typeof svc.fetchCalendarItems).toBe('function');
    expect(typeof svc.createCalendarItem).toBe('function');
  });

  it('wires ContentStudio, CalendarModule, and ApprovalCenter to publishingService', () => {
    const studioSrc = readFileSync(resolve(__dirname, '../modules/publishing/ContentStudio.tsx'), 'utf8');
    const calSrc = readFileSync(resolve(__dirname, '../modules/calendar/CalendarModule.tsx'), 'utf8');
    const appSrc = readFileSync(resolve(__dirname, '../modules/approvals/ApprovalCenter.tsx'), 'utf8');

    expect(studioSrc).toContain('@/services/saas/publishingService');
    expect(calSrc).toContain('@/services/saas/publishingService');
    expect(appSrc).toContain('@/services/saas/publishingService');
    expect(calSrc).not.toContain('nm_calendar_schedule_items');
    expect(calSrc).not.toContain("Sai Baba Women's Hospital");
  });
});
