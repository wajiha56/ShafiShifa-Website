import React, { useState, useMemo } from 'react';
import { MapPin, Compass } from 'lucide-react';
import zonesData from '../data/zones.json';
import { PILOT_ZONE_COUNT } from '../data/pilotZones';

interface ZoneNode {
  id: string;
  slug: string;
  nameEn: string;
  nameUr: string;
  tehsil: string;
  segment: string;
  lat: number;
  lng: number;
  verified: boolean;
}

const SEGMENT_UR: Record<string, string> = { East: 'مشرقی', West: 'مغربی', North: 'شمالی' };
const TEHSIL_UR: Record<string, string> = {
  'Gujranwala City': 'گوجرانوالہ شہر',
  'Gujranwala Cantt': 'گوجرانوالہ کینٹ',
  Aroop: 'اروپ',
  Nandipur: 'نندی پور',
  'Khiali Shahpur': 'خیالی شاہ پور',
  'Qila Didar Singh': 'قلعہ دیدار سنگھ',
  'Nowshera Virkan': 'نوشہرہ ورکاں',
  Kamoke: 'کامونکی',
  'Daska (Neighbor)': 'ڈسکہ (ہمسایہ)',
  'Pasrur (Neighbor)': 'پسرور (ہمسایہ)',
  'Sialkot (Neighbor)': 'سیالکوٹ (ہمسایہ)',
  'Hafizabad (Neighbor)': 'حافظ آباد (ہمسایہ)',
};
const toUrDigits = (n: number | string) => String(n).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

export const RegionalPresenceNodesSection: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  const segName = (seg: string) => (ur ? SEGMENT_UR[seg] ?? seg : seg);
  const tehsilName = (t: string) => (ur ? TEHSIL_UR[t] ?? t : t);
  const [segment, setSegment] = useState<'All' | 'East' | 'West' | 'North'>('All');
  const [selectedZone, setSelectedZone] = useState<ZoneNode>((zonesData as ZoneNode[])[0]);

  const filteredZones = useMemo(() => {
    const list = zonesData as ZoneNode[];
    if (segment === 'All') return list;
    return list.filter((z) => z.segment === segment);
  }, [segment]);

  // The pilot areas, grouped by tehsil (or town) as folding lists instead of one long grid of boxes.
  const groups = useMemo(() => {
    const map = new Map<string, ZoneNode[]>();
    for (const z of filteredZones) map.set(z.tehsil, [...(map.get(z.tehsil) ?? []), z]);
    return [...map.entries()];
  }, [filteredZones]);

  // Project real Gujranwala lat/lng onto an interactive corridor SVG map
  const bounds = useMemo(() => {
    const list = zonesData as ZoneNode[];
    const lats = list.map((z) => z.lat);
    const lngs = list.map((z) => z.lng);
    return {
      minLat: Math.min(...lats) - 0.04,
      maxLat: Math.max(...lats) + 0.04,
      minLng: Math.min(...lngs) - 0.06,
      maxLng: Math.max(...lngs) + 0.06,
    };
  }, []);

  const project = (lat: number, lng: number) => {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 560 + 20;
    const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * 280 + 20;
    return { x, y };
  };

  return (
    <section id="nodes" className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-300 pb-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-800">
            <Compass className="w-4 h-4" />
            {ur ? (
              <span className="font-urdu normal-case tracking-normal" dir="rtl">
                {toUrDigits(PILOT_ZONE_COUNT)} شہری مراکز · ۱۶۶ یونین کونسلیں · ہمسایہ راہداریاں
              </span>
            ) : (
              <span>{PILOT_ZONE_COUNT} City Nodes · 166 Union Councils · Neighbor Corridors</span>
            )}
          </div>
          <h2 className="font-gazette text-2xl sm:text-4xl font-bold text-stone-900">
            {lang === 'ur' ? (
              <span className="font-urdu text-stone-900" dir="rtl">
                گوجرانوالہ ڈویژن اور ملحقہ ہیلتھ کوریڈورز
              </span>
            ) : (
              'Gujranwala Regional Mesh & Corridor Map'
            )}
          </h2>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-stone-200/70 rounded-lg">
          {(['All', 'East', 'West', 'North'] as const).map((seg) => (
            <button
              key={seg}
              onClick={() => setSegment(seg)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                segment === seg
                  ? 'bg-white text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {ur ? (
                <span className="font-urdu" dir="rtl">
                  {seg === 'All' ? `تمام ${toUrDigits(PILOT_ZONE_COUNT)} مراکز` : `${SEGMENT_UR[seg]} حصہ`}
                </span>
              ) : seg === 'All' ? (
                `All ${PILOT_ZONE_COUNT} Nodes`
              ) : (
                `${seg} Segment`
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Gujranwala Corridor Coordinate Map + Active Node Card */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-stone-300 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
              {ur ? (
                <>
                  <span className="font-urdu font-semibold text-stone-800" dir="rtl">گوجرانوالہ کے مراکز کا نقشہ</span>
                  <span className="font-urdu" dir="rtl">یونین کونسل دیکھنے کے لیے کسی نشان پر کلک کریں</span>
                </>
              ) : (
                <>
                  <span className="font-semibold text-stone-800">Interactive Gujranwala Division Node Map</span>
                  <span className="font-courier">Click any pin to inspect Union Council</span>
                </>
              )}
            </div>
            <svg viewBox="0 0 600 320" className="w-full h-auto rounded-xl bg-[#FAF7F0] border border-stone-200">
              {/* Subtle Meridian Grid */}
              {[80, 160, 240].map((y) => (
                <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#E7E0D2" strokeWidth="1" />
              ))}
              {[150, 300, 450].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="320" stroke="#E7E0D2" strokeWidth="1" />
              ))}

              {filteredZones.map((zone) => {
                const { x, y } = project(zone.lat, zone.lng);
                const isSelected = selectedZone.id === zone.id;
                return (
                  <g
                    key={zone.id}
                    onClick={() => setSelectedZone(zone)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 9 : 5.5}
                      fill={isSelected ? '#B45309' : '#14532D'}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    {isSelected && (
                      <text
                        x={x}
                        y={y - 13}
                        textAnchor="middle"
                        className="text-[11px] font-bold"
                        fill="#1C1917"
                      >
                        {ur ? zone.nameUr : zone.nameEn}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-2" data-testid="area-groups">
            {groups.map(([tehsil, zones], gi) => (
              <details
                key={tehsil}
                open={gi === 0 || zones.some((z) => z.id === selectedZone.id) ? true : undefined}
                className="group rounded-xl border border-stone-300 bg-white"
              >
                <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 min-h-12 font-semibold text-sm text-stone-900">
                  <span className={ur ? 'font-urdu' : undefined}>{tehsilName(tehsil)}</span>
                  <span className="inline-flex items-center gap-2 text-xs font-normal text-stone-500">
                    <span className="tabular-nums">
                      {ur ? (
                        <span className="font-urdu" dir="rtl">{toUrDigits(zones.length)} علاقے</span>
                      ) : (
                        <>
                          {zones.length} {zones.length === 1 ? 'area' : 'areas'}
                        </>
                      )}
                    </span>
                    <span aria-hidden="true" className="transition-transform group-open:rotate-180">⌄</span>
                  </span>
                </summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 px-3 pb-3">
                  {zones.map((zone) => {
                    const active = selectedZone.id === zone.id;
                    return (
                      <button
                        key={zone.id}
                        onClick={() => setSelectedZone(zone)}
                        aria-pressed={active}
                        className={`p-3 rounded-lg border text-start transition-colors ${
                          active
                            ? 'border-emerald-900 bg-emerald-50/70'
                            : 'border-stone-200 bg-[#FAF7F0] hover:border-emerald-800/40'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-courier text-stone-500 mb-0.5">
                          <span className={ur ? 'font-urdu' : undefined}>{segName(zone.segment)}</span>
                          <span>{zone.id.replace('gw-uc-', 'UC-')}</span>
                        </div>
                        {ur ? (
                          <div className="font-urdu font-semibold text-sm text-stone-900" dir="rtl">
                            {zone.nameUr}
                          </div>
                        ) : (
                          <>
                            <div className="font-semibold text-sm text-stone-900">{zone.nameEn}</div>
                            <div className="font-urdu text-xs text-emerald-900" dir="rtl">
                              {zone.nameUr}
                            </div>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </details>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-stone-300 bg-white p-6 space-y-5 shadow-sm lg:sticky lg:top-16">
          <div className="flex items-center justify-between text-xs text-stone-500">
            {ur ? (
              <>
                <span className="font-urdu font-semibold text-emerald-800">منتخب علاقہ</span>
                <span className="font-urdu">{segName(selectedZone.segment)} گوجرانوالہ</span>
              </>
            ) : (
              <>
                <span className="font-semibold text-emerald-800">Active Regional Node</span>
                <span>{selectedZone.segment} Gujranwala</span>
              </>
            )}
          </div>

          <div>
            {ur ? (
              <>
                <h3 className="font-urdu text-2xl font-bold text-stone-900" dir="rtl">{selectedZone.nameUr}</h3>
                <p className="font-urdu text-xs text-stone-600 mt-1" dir="rtl">
                  تحصیل: {tehsilName(selectedZone.tehsil)}
                </p>
              </>
            ) : (
              <>
                <h3 className="font-gazette text-2xl font-bold text-stone-900">{selectedZone.nameEn}</h3>
                <div className="font-urdu text-lg text-emerald-900" dir="rtl">
                  {selectedZone.nameUr}
                </div>
                <p className="text-xs text-stone-600 mt-1">Tehsil: {selectedZone.tehsil}</p>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-courier">
            <div className="p-3 rounded-xl bg-[#FAF7F0] border border-stone-200">
              <div className={ur ? 'font-urdu text-stone-500' : 'text-stone-500'}>{ur ? 'عرض البلد' : 'Latitude'}</div>
              <div className="text-stone-900 font-bold mt-0.5 tabular-nums">{selectedZone.lat.toFixed(4)}° N</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF7F0] border border-stone-200">
              <div className={ur ? 'font-urdu text-stone-500' : 'text-stone-500'}>{ur ? 'طول البلد' : 'Longitude'}</div>
              <div className="text-stone-900 font-bold mt-0.5 tabular-nums">{selectedZone.lng.toFixed(4)}° E</div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF7F0] border border-stone-200 space-y-1.5 text-xs text-stone-700">
            <div className="flex items-center gap-2 font-semibold text-stone-900">
              <MapPin className="w-4 h-4 text-emerald-800" />
              {ur ? <span className="font-urdu">ترسیل اور رسائی</span> : <span>Dispatch &amp; Coverage</span>}
            </div>
            {ur ? (
              <p className="font-urdu leading-loose" dir="rtl">
                شافی فارم ایکسپریس (گھر تک مفت ترسیل، ماڈل ٹاؤن سے آغاز) اور ریسکیو 1122 ایمرجنسی راہداری سے منسلک۔
              </p>
            ) : (
              <p>
                Connected to ShafiPharm Express (free doorstep delivery, starting in Model Town) and Rescue 1122
                emergency corridor.
              </p>
            )}
          </div>

          <a
            href={`/uc/${selectedZone.slug}`}
            target="_blank"
            rel="noreferrer"
            className="block text-center w-full py-2.5 rounded-lg border border-emerald-900 text-emerald-900 text-xs font-semibold hover:bg-emerald-900 hover:text-white transition-colors"
          >
            {ur ? <span className="font-urdu">یونین کونسل ڈائریکٹری کا صفحہ کھولیں</span> : 'Open UC Static Directory Page'}
          </a>
        </div>
      </div>
    </section>
  );
};
