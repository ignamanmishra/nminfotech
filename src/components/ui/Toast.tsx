import React from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  text: string;
  tone: 'success' | 'error';
}

export const Toast: React.FC<{ toast: ToastMessage | null; onClose: () => void }> = ({ toast, onClose }) => {
  if (!toast) return null;
  const success = toast.tone === 'success';
  return (
    <div
      role={success ? 'status' : 'alert'}
      className={`fixed top-5 right-5 left-5 sm:left-auto sm:max-w-sm z-[60] flex items-start gap-2.5 text-white px-4 py-3 rounded-2xl shadow-xl text-sm font-bold bg-gradient-to-r ${
        success ? 'from-emerald-500 via-teal-500 to-[#5B5BF6]' : 'from-rose-600 to-orange-500'
      }`}
    >
      {success ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
      <span className="break-words min-w-0">{toast.text}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="ml-auto hover:opacity-80 cursor-pointer">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export function useToast() {
  const [toast, setToast] = React.useState<ToastMessage | null>(null);
  React.useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.tone === 'success' ? 4000 : 8000);
    return () => clearTimeout(timer);
  }, [toast]);
  const showToast = React.useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => setToast({ text, tone }),
    []
  );
  return { toast, showToast, clearToast: () => setToast(null) };
}
