import React, { useMemo, useState } from 'react';
import {
  HeartPulse,
  Droplet,
  Activity,
  Thermometer,
  Wind,
  CloudFog,
  Scale,
  Baby,
  Pill,
  Snowflake,
  Footprints,
  Accessibility,
  ShieldPlus,
  Armchair,
  BedDouble,
  Bandage,
  Hand,
  Flame,
  BriefcaseMedical,
  Stethoscope,
  Package,
  Truck,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  SHOWCASE_ITEMS,
  HOME_KITS,
  AGE_GROUPS,
  CONDITIONS,
  SHAFI_FARM_REVIEW,
  SHAFI_FARM_NOTE,
  itemById,
  type ShowcaseItem,
  type AgeGroup,
  type ConditionId,
} from '../data/shafiFarmCatalog';
import { productImage, kitImage } from '../data/productImages';
import { ShafiPharmLink } from './ShafiPharmLink';
import { SHAFIPHARM_LIVE } from '../config';
import { ITEM_UTILITY_UR, KIT_FOR_WHOM_UR, SHAFI_FARM_NOTE_UR } from '../data/shafiFarmCatalogUr';

const ICONS: Record<string, LucideIcon> = {
  HeartPulse, Droplet, Activity, Thermometer, Wind, CloudFog, Scale, Baby, Pill, Snowflake, Footprints,
  Accessibility, ShieldPlus, Armchair, BedDouble, Bandage, Hand, Flame, BriefcaseMedical, Stethoscope,
};

type Tab = 'kits' | 'age' | 'condition' | 'all';

function ItemCard({ item, lang }: { item: ShowcaseItem; lang: 'en' | 'ur' }) {
  const Icon = ICONS[item.icon] ?? Package;
  const ur = lang === 'ur';
  const [imgOk, setImgOk] = useState(true);
  return (
    <div className="gold-card p-4 flex flex-col gap-2 h-full">
      <div className="flex items-start gap-3">
        <span className="w-16 h-16 rounded-xl border border-[#C5A059] bg-[#FBF8F0] flex items-center justify-center shrink-0 overflow-hidden">
          {imgOk ? (
            <img src={productImage(item.id)} alt="" width={480} height={480} loading="lazy" decoding="async" className="w-full h-full object-contain" onError={() => setImgOk(false)} />
          ) : (
            <Icon className="w-5 h-5 text-emerald-900" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0">
          {ur ? (
            <div className="font-urdu font-semibold text-stone-900 text-sm leading-loose">{item.nameUr}</div>
          ) : (
            <>
              <div className="font-semibold text-stone-900 text-sm leading-snug">{item.name}</div>
              <div className="font-urdu text-xs text-amber-900" dir="rtl">{item.nameUr}</div>
            </>
          )}
        </div>
      </div>
      <p className={`text-xs text-stone-600 leading-relaxed flex-1${ur ? ' font-urdu' : ''}`}>{ur ? ITEM_UTILITY_UR[item.id] ?? item.utility : item.utility}</p>
      <ShafiPharmLink productId={item.id} className={`self-start text-xs font-semibold text-emerald-900 hover:underline${ur ? ' font-urdu' : ''}`}>
        {SHAFIPHARM_LIVE ? (lang === 'ur' ? 'شافی فارم پر دیکھیں ←' : 'View & buy on ShafiPharm →') : lang === 'ur' ? 'شافی فارم جلد آرہا ہے' : 'ShafiPharm opening soon'}
      </ShafiPharmLink>
    </div>
  );
}

export const ShafiFarmShowcase: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const [tab, setTab] = useState<Tab>('kits');
  const [age, setAge] = useState<AgeGroup>('elderly');
  const [condition, setCondition] = useState<ConditionId>('diabetes');
  const reviewed = !!SHAFI_FARM_REVIEW.reviewedAt;
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';

  const filtered = useMemo(() => {
    if (tab === 'age') return SHOWCASE_ITEMS.filter((i) => i.ages.includes(age));
    if (tab === 'condition') return SHOWCASE_ITEMS.filter((i) => i.conditions.includes(condition));
    return SHOWCASE_ITEMS;
  }, [tab, age, condition]);

  const tabs: { id: Tab; en: string; ur: string }[] = [
    { id: 'kits', en: 'Home-care kits', ur: 'گھریلو کٹس' },
    { id: 'age', en: 'By age', ur: 'عمر کے لحاظ سے' },
    { id: 'condition', en: 'By condition', ur: 'بیماری کے لحاظ سے' },
    { id: 'all', en: 'All gadgets', ur: 'تمام آلات' },
  ];

  return (
    <section id="shafi-farm" className="px-4 sm:px-6 py-10 max-w-[1400px] mx-auto space-y-6">
      <div className="rule-double pt-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1">
          <div className={`text-xs font-courier uppercase tracking-widest font-bold text-amber-800${ur ? ' font-urdu normal-case tracking-normal' : ''}`}>
            {ur ? 'شوکیس ڈیسک · براہِ راست چین سے درآمد' : 'Showcase Desk · Imported direct from China'}
          </div>
          <h2 className="font-gazette text-2xl sm:text-3xl font-bold text-stone-900">
            {ur ? (
              <span className="font-urdu" dir="rtl">شافی فارم شوکیس</span>
            ) : (
              <>
                Shafi Farm <span className="font-urdu text-xl text-emerald-900 ms-2" dir="rtl">شافی فارم شوکیس</span>
              </>
            )}
          </h2>
          <p className={`text-sm text-stone-600 max-w-2xl${uf}`}>
            {ur
              ? 'کم قیمت پر گھریلو نرسنگ کٹس اور صحت کے آلات، ہر ایک کے استعمال کے ساتھ۔ آرڈر شافی فارم (ShafiPharm) پر ہوں گے۔'
              : 'Home nursing-care kits and health gadgets at low prices, with what each one is for. Orders are placed on ShafiPharm.'}
          </p>
        </div>
        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${reviewed ? 'border-emerald-800/40 text-emerald-900 bg-emerald-50' : 'border-amber-700/40 text-amber-900 bg-amber-50'}`}>
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span className={ur ? 'font-urdu' : undefined}>
            {ur
              ? reviewed
                ? 'ڈاکٹر طیب عارف بٹ کی تجویز کردہ'
                : 'مسودہ فہرست · ڈاکٹر طیب عارف بٹ کے جائزے کی منتظر'
              : reviewed
                ? `Recommended by ${SHAFI_FARM_REVIEW.reviewer}`
                : `Draft list · awaiting review by ${SHAFI_FARM_REVIEW.reviewer}`}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Shafi Farm showcase">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${tab === t.id ? 'bg-emerald-900 text-white border-emerald-900' : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'}`}
          >
            <span className={lang === 'ur' ? 'font-urdu' : ''}>{lang === 'ur' ? t.ur : t.en}</span>
          </button>
        ))}
      </div>

      {tab === 'age' && (
        <div className="flex flex-wrap gap-2">
          {AGE_GROUPS.map((g) => (
            <button key={g.id} type="button" aria-pressed={age === g.id} onClick={() => setAge(g.id)} className={`px-3 py-1 rounded-lg text-xs border ${age === g.id ? 'border-[#C5A059] bg-amber-50 text-amber-900 font-semibold' : 'border-stone-200 bg-white text-stone-600'}`}>
              {lang === 'ur' ? <span className="font-urdu">{g.ur}</span> : g.en}
            </button>
          ))}
        </div>
      )}
      {tab === 'condition' && (
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <button key={c.id} type="button" aria-pressed={condition === c.id} onClick={() => setCondition(c.id)} className={`px-3 py-1 rounded-lg text-xs border ${condition === c.id ? 'border-[#C5A059] bg-amber-50 text-amber-900 font-semibold' : 'border-stone-200 bg-white text-stone-600'}`}>
              {lang === 'ur' ? <span className="font-urdu">{c.ur}</span> : c.en}
            </button>
          ))}
        </div>
      )}

      {tab === 'kits' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {HOME_KITS.map((k) => (
            <article key={k.id} className="gold-card p-5 space-y-3">
              <img
                src={kitImage(k.id)}
                alt={`${k.name}: ${k.items.map((id) => itemById(id)?.name).filter(Boolean).join(', ')}`}
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[4/3] object-cover rounded-lg border border-stone-200 bg-[#FBF8F0]"
              />
              <div>
                {ur ? (
                  <h3 className="font-urdu font-bold text-lg text-stone-900 leading-loose">{k.nameUr}</h3>
                ) : (
                  <>
                    <h3 className="font-gazette font-bold text-lg text-stone-900 leading-tight">{k.name}</h3>
                    <div className="font-urdu text-sm text-emerald-900" dir="rtl">{k.nameUr}</div>
                  </>
                )}
                <p className={`text-xs text-stone-600 mt-1${uf}`}>{ur ? KIT_FOR_WHOM_UR[k.id] ?? k.forWhom : k.forWhom}</p>
              </div>
              <ul className="space-y-1.5">
                {k.items.map((id) => {
                  const it = itemById(id);
                  if (!it) return null;
                  const Icon = ICONS[it.icon] ?? Package;
                  return (
                    <li key={id} className={`flex items-center gap-2 text-xs text-stone-700${uf}`}>
                      <Icon className="w-3.5 h-3.5 text-emerald-900 shrink-0" aria-hidden="true" /> {ur ? it.nameUr : it.name}
                    </li>
                  );
                })}
              </ul>
              <ShafiPharmLink productId={`kit-${k.id}`} className={`inline-block text-xs font-semibold text-emerald-900 hover:underline${uf}`}>
                {SHAFIPHARM_LIVE
                  ? ur ? 'یہ کٹ شافی فارم پر لیں ←' : 'Get this kit on ShafiPharm →'
                  : ur ? 'شافی فارم جلد آرہا ہے' : 'ShafiPharm opening soon'}
              </ShafiPharmLink>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((i) => (
            <ItemCard key={i.id} item={i} lang={lang} />
          ))}
          {filtered.length === 0 && <p className={`text-sm text-stone-500${uf}`}>{ur ? 'اس گروپ میں ابھی کوئی چیز نہیں۔' : 'No items in this group yet.'}</p>}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-stone-200 bg-[#FFFDF7] px-4 py-3">
        <Truck className="w-5 h-5 text-emerald-900 shrink-0" aria-hidden="true" />
        {ur ? (
          <p className="font-urdu text-xs text-stone-700 leading-loose">
            <strong>مفت گھر تک ترسیل</strong> شافی فارم کی طرف سے، ماڈل ٹاؤن میں ایک پارٹنر فارمیسی سے شروع ہو کر گوجرانوالہ کی ہر یونین کونسل تک۔ {SHAFI_FARM_NOTE_UR}
          </p>
        ) : (
          <p className="text-xs text-stone-700 leading-relaxed">
            <strong>Free doorstep delivery</strong> from ShafiPharm, starting in Model Town with a partner pharmacy and expanding to every union council of Gujranwala. {SHAFI_FARM_NOTE}
          </p>
        )}
      </div>
    </section>
  );
};
