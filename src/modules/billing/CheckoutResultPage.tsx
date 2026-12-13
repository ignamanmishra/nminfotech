import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';

export const CheckoutResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const status = (searchParams.get('status') || 'pending').toLowerCase();
  const orderId = searchParams.get('order_id') || '';

  return (
    <PageContainer title="Checkout Status" subtitle="Razorpay server-verified payment outcome">
      <div className="max-w-lg mx-auto rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-4 shadow-sm">
        {status === 'success' ? (
          <>
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Payment Verified</h2>
            <p className="text-xs text-slate-600">
              Your subscription has been activated via signed Razorpay webhook.
              {orderId && ` Order ID: ${orderId}`}
            </p>
          </>
        ) : status === 'failed' ? (
          <>
            <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Payment Failed</h2>
            <p className="text-xs text-slate-600">
              Your payment could not be completed. No subscription changes were applied.
            </p>
          </>
        ) : (
          <>
            <Clock className="w-12 h-12 text-amber-500 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Awaiting Webhook Confirmation</h2>
            <p className="text-xs text-slate-600">
              We are verifying the payment signature with Razorpay. Your invoice will appear in Billing once confirmed.
            </p>
          </>
        )}

        <div className="flex items-center justify-center gap-3 pt-2">
          <Link to="/billing/invoices" className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center">
            View Invoices
          </Link>
          <Link to="/subscription" className="h-10 px-5 rounded-xl bg-[#5B5BF6] text-white text-xs font-semibold inline-flex items-center">
            Go to Subscription
          </Link>
        </div>
      </div>
    </PageContainer>
  );
};
