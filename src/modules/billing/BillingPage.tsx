import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Receipt, CreditCard, Printer } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import { fetchOrganizationInvoices } from '@/services/saas/plansService';
import { Invoice } from '@/types/saas';

export const BillingPage: React.FC = () => {
  const { user } = useAuth();
  const orgId = user?.organizationId;
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchOrganizationInvoices(orgId)
      .then((rows) => {
        if (!cancelled) {
          setInvoices(rows);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orgId]);

  return (
    <PageContainer
      title="Billing & GST Invoices"
      subtitle="Razorpay verified payment receipts and tax-compliant GST invoices"
      actions={
        <Link
          to="/checkout"
          className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
        >
          <CreditCard className="w-3.5 h-3.5" /> Pay / Upgrade Plan
        </Link>
      }
    >
      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-500">
          Loading GST invoices from Supabase...
        </div>
      ) : invoices.length === 0 ? (
        <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Receipt className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No invoices generated yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Completed Razorpay subscription payments automatically generate GST-compliant invoices here.
          </p>
          <Link
            to="/checkout"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold"
          >
            Go to Checkout
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Billed To</th>
                  <th className="py-3 px-4">Subtotal</th>
                  <th className="py-3 px-4">GST (18%)</th>
                  <th className="py-3 px-4">Grand Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#5B5BF6]" />
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(inv.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{inv.billingName}</td>
                    <td className="py-3 px-4 font-mono">₹{inv.subtotal.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 font-mono">₹{inv.taxAmount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      ₹{inv.grandTotal.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 text-[#5B5BF6] hover:text-[#4A47E0] font-bold cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
