import React, { useState } from 'react';
import { Plus, Smile, Frown, X } from 'lucide-react';
import { GmbSettings } from '@/types/saas';

/** Old profiles were saved with these fillers; they say nothing about the business. */
const FILLERS = ['Primary Service', 'Customer Care', 'Local City', 'Quality Service'];
export const withoutFillers = (settings: GmbSettings): GmbSettings => ({
  ...settings,
  keywords: settings.keywords.filter((v) => !FILLERS.includes(v)),
  products: settings.products.filter((v) => !FILLERS.includes(v)),
  services: settings.services.filter((v) => !FILLERS.includes(v)),
  serviceAreas: settings.serviceAreas.filter((v) => !FILLERS.includes(v)),
});

const LISTS = [
  { key: 'keywords', label: 'Words to mention in replies', hint: 'e.g. skin treatment', tone: 'bg-indigo-50 text-indigo-700' },
  { key: 'services', label: 'Services', hint: 'e.g. laser hair removal', tone: 'bg-emerald-50 text-emerald-700' },
  { key: 'products', label: 'Products or packages', hint: 'e.g. bridal package', tone: 'bg-pink-50 text-pink-700' },
  { key: 'serviceAreas', label: 'Areas you serve', hint: 'e.g. Raipur', tone: 'bg-amber-50 text-amber-800' },
] as const;

const ChipInput: React.FC<{ label: string; hint: string; tone: string; values: string[]; onChange: (values: string[]) => void }> = ({
  label,
  hint,
  tone,
  values,
  onChange,
}) => {
  const [draft, setDraft] = useState('');
  const add = () => {
    const next = draft.split(',').map((v) => v.trim()).filter((v) => v && !values.includes(v));
    if (next.length) onChange([...values, ...next]);
    setDraft('');
  };
  return (
    <div className="rounded-2xl border border-slate-200 p-4">
      <p className="text-sm font-bold text-slate-900">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2 min-h-[28px]">
        {values.map((value) => (
          <span key={value} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${tone}`}>
            {value}
            <button type="button" aria-label={`Remove ${value}`} onClick={() => onChange(values.filter((v) => v !== value))} className="cursor-pointer">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        {values.length === 0 && <span className="text-xs text-slate-400">Nothing added yet</span>}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={draft}
          aria-label={label}
          placeholder={hint}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          className="flex-1 min-w-0 px-3 border border-slate-200"
        />
        <button type="button" aria-label={`Add to ${label}`} onClick={add} className="w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center cursor-pointer">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const Choice: React.FC<{ label: string; options: readonly string[]; value: string; onChange: (value: string) => void }> = ({
  label,
  options,
  value,
  onChange,
}) => (
  <fieldset>
    <legend className="text-sm font-bold text-slate-900 mb-2">{label}</legend>
    <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`min-h-[40px] rounded-xl text-sm font-bold cursor-pointer ${value === option ? 'bg-white text-[#4A47E0] shadow' : 'text-slate-500'}`}
        >
          {option}
        </button>
      ))}
    </div>
  </fieldset>
);

export const GmbReplySettings: React.FC<{
  value: GmbSettings;
  onChange: (value: GmbSettings) => void;
  onSave: () => void;
}> = ({ value, onChange, onSave }) => (
  <div className="space-y-5">
    <div className="grid gap-3 sm:grid-cols-2">
      {[
        { key: 'autoPublishPositive' as const, icon: Smile, title: 'Auto-reply to 4–5★', text: 'A warm thank-you is posted on Google within a few minutes.', on: 'from-emerald-500 to-teal-500' },
        { key: 'autoPublishNegative' as const, icon: Frown, title: 'Auto-reply to 1–3★', text: 'A public apology is posted without approval. Legal or safety complaints are only alerted.', on: 'from-rose-500 to-orange-500' },
      ].map(({ key, icon: Icon, title, text, on }) => {
        const active = Boolean(value[key]);
        return (
          <button
            key={key}
            type="button"
            role="switch"
            aria-checked={active}
            onClick={() => onChange({ ...value, [key]: !active })}
            className={`text-left rounded-3xl p-4 cursor-pointer border-2 ${active ? `border-transparent text-white bg-gradient-to-br ${on}` : 'border-slate-200 bg-white text-slate-900'}`}
          >
            <span className="flex items-center justify-between">
              <Icon className="w-7 h-7" />
              <span className={`text-xs font-bold rounded-full px-3 py-1 ${active ? 'bg-white/25' : 'bg-slate-100 text-slate-500'}`}>{active ? 'ON' : 'OFF'}</span>
            </span>
            <span className="block mt-3 text-base font-bold">{title}</span>
            <span className={`block mt-1 text-xs ${active ? 'text-white/85' : 'text-slate-500'}`}>{text}</span>
          </button>
        );
      })}
    </div>
    <p className="text-xs text-slate-500">Only reviews that arrive after you switch this on are answered.</p>

    <div className="grid gap-4 sm:grid-cols-2">
      <Choice label="Tone" options={['Professional', 'Friendly', 'Formal']} value={value.tone} onChange={(tone) => onChange({ ...value, tone: tone as GmbSettings['tone'] })} />
      <Choice label="Length" options={['Short', 'Medium', 'Long']} value={value.length} onChange={(length) => onChange({ ...value, length: length as GmbSettings['length'] })} />
    </div>

    <div className="grid gap-3 sm:grid-cols-2">
      {LISTS.map((list) => (
        <ChipInput
          key={list.key}
          label={list.label}
          hint={list.hint}
          tone={list.tone}
          values={value[list.key]}
          onChange={(values) => onChange({ ...value, [list.key]: values })}
        />
      ))}
    </div>

    <button type="button" onClick={onSave} className="w-full min-h-[48px] rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] shadow-lg shadow-indigo-500/30 cursor-pointer">
      Save reply settings
    </button>
  </div>
);
