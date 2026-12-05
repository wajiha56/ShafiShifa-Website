import React, { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import type {
  FacilityTier,
  FacilityTierColor,
  FeeTierColor,
  HoneycombNode,
  LiveStatusColor,
} from '../data/honeycombNodes';
import { COMING_LATER_TEHSILS, COMING_LATER_TEXT, isNodeInPilot } from '../data/honeycombNodes';

export function tierBadgeStyle(color: FacilityTierColor): string {
  if (color === 'Deep Navy') return 'bg-[#0F2942] text-white border-[#0F2942]';
  if (color === 'Teal') return 'bg-[#0D7377] text-white border-[#0D7377]';
  return 'bg-[#1B5E3A] text-white border-[#1B5E3A]';
}

export function liveStatusStyle(color: LiveStatusColor): string {
  if (color === 'Emerald') return 'bg-emerald-50 text-emerald-900 border-emerald-600/40';
  if (color === 'Amber') return 'bg-amber-50 text-amber-950 border-amber-600/40';
  if (color === 'Crimson') return 'bg-red-50 text-red-900 border-red-600/40';
  return 'bg-slate-100 text-slate-700 border-slate-400/50';
}

export function liveStatusLabel(color: LiveStatusColor, lang: 'en' | 'ur'): string {
  if (lang === 'ur') {
    if (color === 'Emerald') return 'تصدیق شدہ آن لائن ٹوکن';
    if (color === 'Amber') return 'صرف واک اِن';
    if (color === 'Crimson') return 'ایمرجنسی فاسٹ ٹریک';
    return 'آج غیر تصدیق شدہ';
  }
  if (color === 'Emerald') return 'Confirmed Online Token';
  if (color === 'Amber') return 'Walk-In Only';
  if (color === 'Crimson') return 'Emergency Fast-Track';
  return 'Unverified Today';
}

export function feeBadgeStyle(color: FeeTierColor): string {
  if (color === 'Green') return 'bg-emerald-50 text-emerald-900 border-emerald-700/30';
  if (color === 'Gold') return 'bg-amber-50 text-amber-950 border-amber-700/35';
  return 'bg-sky-50 text-sky-950 border-sky-700/30';
}

export function feeTierLabel(color: FeeTierColor, feePkr: number, lang: 'en' | 'ur'): string {
  if (color === 'Green' || feePkr === 0) {
    return lang === 'ur' ? 'مفت سرکاری / ٹرسٹ او پی ڈی' : 'Free Govt / Trust OPD';
  }
  if (color === 'Gold') {
    return lang === 'ur'
      ? `صحت سہولت پینل · Rs. ${feePkr.toLocaleString()}`
      : `Sehat Sahulat / Panel · Rs. ${feePkr.toLocaleString()}`;
  }
  return lang === 'ur'
    ? `مقررہ فیس · Rs. ${feePkr.toLocaleString()}`
    : `Fixed Fee · Rs. ${feePkr.toLocaleString()}`;
}

export function tierLabel(tier: FacilityTier, lang: 'en' | 'ur'): string {
  if (lang === 'ur') {
    if (tier === 'Central Hub') return 'مرکزی ڈی ایچ کیو / سٹی حب';
    if (tier === 'Tehsil Hub') return 'تحصیل حب';
    return 'یونین کونسل / بی ایچ یو نوڈ';
  }
  return tier;
}

export const ColorLegendBar: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  return (
    <div className="rounded-xl border border-stone-300 bg-[#FAF7F0] p-3 sm:p-4 text-xs space-y-2">
      <div className="font-semibold uppercase tracking-wider text-[11px] text-stone-700">
        {ur ? '4-سطحی کلر کوڈڈ ہیلتھ سسٹم' : '4-Layer Color-Coded Healthcare System'}
      </div>
      <div className="grid gap-2 sm:grid-cols-3 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-stone-700">{ur ? 'درجہ:' : 'Tiers:'}</span>
          <span className="px-1.5 py-0.5 rounded bg-[#0F2942] text-white font-medium">Central DHQ</span>
          <span className="px-1.5 py-0.5 rounded bg-[#0D7377] text-white font-medium">Tehsil Hub</span>
          <span className="px-1.5 py-0.5 rounded bg-[#1B5E3A] text-white font-medium">UC / BHU</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-stone-700">{ur ? 'حیثیت:' : 'Status:'}</span>
          <span className="px-1.5 py-0.5 rounded border border-emerald-600/40 bg-emerald-50 text-emerald-900 font-medium">Emerald</span>
          <span className="px-1.5 py-0.5 rounded border border-amber-600/40 bg-amber-50 text-amber-950 font-medium">Amber</span>
          <span className="px-1.5 py-0.5 rounded border border-red-600/40 bg-red-50 text-red-900 font-medium">Crimson</span>
          <span className="px-1.5 py-0.5 rounded border border-slate-400/50 bg-slate-100 text-slate-700 font-medium">Slate</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-stone-700">{ur ? 'فیس:' : 'Fees:'}</span>
          <span className="px-1.5 py-0.5 rounded border border-emerald-700/30 bg-emerald-50 text-emerald-900 font-medium">Free</span>
          <span className="px-1.5 py-0.5 rounded border border-sky-700/30 bg-sky-50 text-sky-950 font-medium">Fixed</span>
          <span className="px-1.5 py-0.5 rounded border border-amber-700/35 bg-amber-50 text-amber-950 font-medium">Sehat Panel</span>
        </div>
      </div>
    </div>
  );
};

interface NodeSelectorProps {
  nodes: HoneycombNode[];
  value: number;
  onChange: (nodeId: number) => void;
  lang: 'en' | 'ur';
  id?: string;
  label?: string;
}

export const NodeSelector: React.FC<NodeSelectorProps> = ({
  nodes,
  value,
  onChange,
  lang,
  id = 'honeycomb-node-select',
  label,
}) => {
  const ur = lang === 'ur';
  const [filterText, setFilterText] = useState('');

  const grouped = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const matched = q
      ? nodes.filter(
          (n) =>
            n.area_en.toLowerCase().includes(q) ||
            n.area_ur.includes(filterText.trim()) ||
            n.tehsil.toLowerCase().includes(q) ||
            n.uc_code.toLowerCase().includes(q) ||
            String(n.node_id) === q
        )
      : nodes;

    const map = new Map<string, HoneycombNode[]>();
    for (const node of matched) {
      const list = map.get(node.tehsil) ?? [];
      list.push(node);
      map.set(node.tehsil, list);
    }
    return Array.from(map.entries());
  }, [nodes, filterText]);

  const selected = nodes.find((n) => n.node_id === value) ?? nodes[0];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className={`text-xs font-semibold text-stone-700 flex items-center gap-1.5${ur ? ' font-urdu' : ''}`}>
          <MapPin className="w-3.5 h-3.5 text-emerald-800 shrink-0" aria-hidden="true" />
          <span>{label || (ur ? 'گوجرانوالہ ڈویژن نوڈ منتخب کریں (1 تا 36)' : 'Select Gujranwala Division Node (1–36)')}</span>
        </label>
        {selected && (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${tierBadgeStyle(selected.tier_color)}`}>
            {selected.uc_code} · {tierLabel(selected.facility_tier, lang)}
          </span>
        )}
        {selected && !isNodeInPilot(selected.node_id) && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border border-amber-600/50 bg-amber-50 text-amber-950">
            {COMING_LATER_TEXT.label[lang]}
          </span>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-12">
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={ur ? 'نوڈ یا علاقہ تلاش کریں…' : 'Filter node, UC, or tehsil…'}
            aria-label={ur ? 'نوڈ تلاش کریں' : 'Filter nodes'}
            className="w-full min-h-11 ps-9 pe-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
        </div>
        <div className="sm:col-span-7">
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full min-h-11 px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
          >
            {grouped.map(([tehsil, items]) => (
              <optgroup
                key={tehsil}
                label={COMING_LATER_TEHSILS.has(tehsil) ? `${tehsil} (${COMING_LATER_TEXT.label.en} · ${COMING_LATER_TEXT.label.ur})` : tehsil}
              >
                {items.map((n) => (
                  <option key={n.node_id} value={n.node_id}>
                    Node {n.node_id} ({n.uc_code}): {n.area_en} | {n.area_ur} [{n.tier_color}]
                    {isNodeInPilot(n.node_id) ? '' : ` — ${COMING_LATER_TEXT.label[lang]}`}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
