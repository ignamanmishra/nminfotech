import React from 'react';
import { Check, PartyPopper, Trash2 } from 'lucide-react';

export interface ConnectedSummary {
  title: string;
  unitName: string;
  accounts: string[];
  actionLabel?: string;
  onAction?: () => void;
}

const CONFETTI = [
  'top-5 left-8 w-2 h-3 rotate-12 bg-amber-300',
  'top-10 left-20 w-2 h-2 rounded-full bg-cyan-300',
  'top-6 right-12 w-3 h-2 -rotate-12 bg-emerald-300',
  'top-16 right-8 w-2 h-2 rounded-full bg-white',
  'bottom-8 left-12 w-3 h-1.5 rotate-45 bg-white/80',
  'bottom-12 right-16 w-2 h-3 -rotate-45 bg-amber-200',
];

/** Colourful confirmation shown after accounts are added to a business unit. */
export const ConnectedDialog: React.FC<{ summary: ConnectedSummary | null; onClose: () => void }> = ({
  summary,
  onClose,
}) => {
  if (!summary) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={summary.title} className="fixed inset-0 z-[60] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md overflow-hidden">
        <div className="relative px-6 pt-8 pb-7 text-center text-white bg-gradient-to-br from-[#5B5BF6] via-[#8B5CF6] to-[#EC4899]">
          <div className="absolute -top-10 -right-8 w-32 h-32 rounded-full bg-cyan-300/30 blur-2xl" />
          <div className="absolute -bottom-12 -left-8 w-32 h-32 rounded-full bg-amber-300/30 blur-2xl" />
          {CONFETTI.map((piece) => (
            <span key={piece} aria-hidden className={`absolute rounded-sm ${piece}`} />
          ))}
          <div className="relative mx-auto w-16 h-16 rounded-3xl bg-white/20 border border-white/40 flex items-center justify-center shadow-lg">
            <PartyPopper className="w-8 h-8" />
          </div>
          <h2 className="relative mt-4 text-xl font-bold">{summary.title}</h2>
          <p className="relative mt-1 text-sm text-white/85">
            Added to <b className="font-semibold text-white">{summary.unitName}</b>
          </p>
        </div>

        <div className="p-6 space-y-5">
          <ul className="space-y-2 max-h-48 overflow-y-auto">
            {summary.accounts.map((name) => (
              <li key={name} className="flex items-center gap-3 rounded-2xl bg-emerald-50 border border-emerald-100 px-3.5 py-2.5">
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="text-sm font-semibold text-slate-800 truncate">{name}</span>
              </li>
            ))}
          </ul>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 min-h-[44px] rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              Done
            </button>
            {summary.onAction && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  summary.onAction?.();
                }}
                className="flex-1 min-h-[44px] rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] shadow-lg shadow-indigo-500/30 cursor-pointer"
              >
                {summary.actionLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Lets the person choose which discovered accounts to add; nothing is saved until they confirm. */
export const SelectAccountsDialog: React.FC<{
  open: boolean;
  title: string;
  unitName: string;
  options: Array<{ id: string; name: string; detail?: string }>;
  onCancel: () => void;
  onConfirm: (ids: string[]) => void;
}> = ({ open, title, unitName, options, onCancel, onConfirm }) => {
  const [chosen, setChosen] = React.useState<string[]>([]);
  React.useEffect(() => {
    if (open) setChosen([]);
  }, [open]);
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500 mt-1">
            Only the accounts you tick are added to <b>{unitName}</b>.
          </p>
        </div>
        <div className="max-h-72 overflow-y-auto space-y-2">
          {options.map((o) => {
            const on = chosen.includes(o.id);
            return (
              <label key={o.id} className={`flex items-center gap-3 rounded-2xl border p-3.5 cursor-pointer ${on ? 'border-[#5B5BF6] bg-[#EEF0FF]' : 'border-slate-200 hover:bg-slate-50'}`}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => setChosen((prev) => (on ? prev.filter((id) => id !== o.id) : [...prev, o.id]))}
                  className="w-4 h-4 accent-[#5B5BF6]"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900 truncate">{o.name}</span>
                  {o.detail && <span className="block text-xs text-slate-500 truncate">{o.detail}</span>}
                </span>
              </label>
            );
          })}
        </div>
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onCancel} className="min-h-[42px] px-4 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
            Cancel
          </button>
          <button
            type="button"
            disabled={chosen.length === 0}
            onClick={() => onConfirm(chosen)}
            className="min-h-[42px] px-5 rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] disabled:opacity-50 cursor-pointer"
          >
            Add selected ({chosen.length})
          </button>
        </div>
      </div>
    </div>
  );
};

/** Asks before something is removed from the panel. */
export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ open, title, message, confirmLabel, onCancel, onConfirm }) => {
  if (!open) return null;
  return (
    <div role="alertdialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm p-6 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/30">
          <Trash2 className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{message}</p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onCancel} className="flex-1 min-h-[44px] rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="flex-1 min-h-[44px] rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-rose-500 to-orange-500 cursor-pointer">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Lets a company add accounts with a Meta access token when the Facebook popup is not an option. */
export const TokenDialog: React.FC<{
  open: boolean;
  onCancel: () => void;
  onSubmit: (token: string) => void;
}> = ({ open, onCancel, onSubmit }) => {
  const [token, setToken] = React.useState('');
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label="Add with access token" className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        className="bg-white w-full max-w-md"
        onSubmit={(e) => {
          e.preventDefault();
          if (token.trim()) onSubmit(token.trim());
          setToken('');
        }}
      >
        <div className="rounded-t-[inherit] px-6 py-5 text-white bg-gradient-to-br from-[#0b1026] via-[#3730a3] to-[#8b5cf6]">
          <h2 className="text-xl font-bold">Add with access token</h2>
          <p className="mt-1 text-sm text-white/80">Paste a Meta user token. You then choose which accounts to add.</p>
        </div>
        <div className="p-6 space-y-4">
          <textarea
            required
            rows={3}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="EAAB…"
            className="w-full p-3 rounded-xl border border-slate-200 font-mono text-sm"
          />
          <div className="flex gap-3">
            <button type="button" onClick={onCancel} className="flex-1 min-h-[44px] rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="flex-1 min-h-[44px] rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] cursor-pointer">
              Find my accounts
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
