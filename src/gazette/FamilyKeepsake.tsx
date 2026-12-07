import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';

/** Draw the keepsake card. Exported for tests. Everything happens on this device; nothing is uploaded. */
export function drawKeepsake(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { name, town, year, made }: { name: string; town: string; year: string; made: string },
) {
  ctx.fillStyle = '#efe4c8';
  ctx.fillRect(0, 0, w, h);
  // light newsprint grain, fixed pattern so the card looks the same every time
  for (let i = 0; i < 1400; i++) {
    const x = (i * 97) % w;
    const y = (i * 53 + ((i * i) % 41)) % h;
    ctx.fillStyle = i % 2 ? 'rgba(68,52,34,0.05)' : 'rgba(255,250,240,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = '#29221c';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.lineWidth = 1;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  ctx.fillStyle = '#1c1917';
  ctx.textAlign = 'center';
  ctx.font = "bold 13px 'Old Standard TT', Georgia, serif";
  ctx.fillText('THE SHAFI SHIFA GAZETTE  ·  FAMILY KEEPSAKE', w / 2, 56);
  ctx.beginPath();
  ctx.moveTo(44, 68);
  ctx.lineTo(w - 44, 68);
  ctx.stroke();

  ctx.font = "30px 'UnifrakturMaguntia', 'Playfair Display', Georgia, serif";
  ctx.fillText('In Fond Memory', w / 2, 110);

  ctx.font = "italic 18px 'Old Standard TT', Georgia, serif";
  ctx.fillText(`${town}${year ? `  ·  ${year}` : ''}`, w / 2, 144);

  ctx.font = "bold 28px 'Playfair Display', Georgia, serif";
  ctx.fillText(name, w / 2, 192, w - 100);

  ctx.font = "17px 'Old Standard TT', Georgia, serif";
  ctx.fillText('Remembered by the family, with love and gratitude.', w / 2, 232, w - 100);

  ctx.beginPath();
  ctx.moveTo(44, h - 58);
  ctx.lineTo(w - 44, h - 58);
  ctx.stroke();
  ctx.font = "11px 'Old Standard TT', Georgia, serif";
  ctx.fillStyle = '#57534e';
  ctx.fillText(`A KEEPSAKE MADE ON ${made.toUpperCase()}. NOT A HISTORICAL RECORD.`, w / 2, h - 38);
}

/**
 * "Your family in the Gazette": a keepsake card typeset on this device from a name, town and year.
 * It is clearly a keepsake, never presented as an archive clipping, and nothing typed here is saved or sent.
 */
export const FamilyKeepsake: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const [name, setName] = useState('');
  const [town, setTown] = useState('Gujranwala');
  const [year, setYear] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const made = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext?.('2d');
    if (!c || !ctx) return;
    const draw = () =>
      drawKeepsake(ctx, c.width, c.height, {
        name: name.trim() || (ur ? 'Your elder’s name' : 'Your elder’s name'),
        town: town.trim() || 'Gujranwala',
        year: year.trim().slice(0, 4),
        made,
      });
    draw();
    // Redraw once the gazette fonts have loaded.
    document.fonts?.ready.then(draw).catch(() => {});
  }, [name, town, year, made, ur]);

  const fileName = `shafi-shifa-keepsake-${(name || 'family').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  const save = () => {
    const c = canvas.current;
    if (!c) return;
    const a = document.createElement('a');
    a.download = fileName;
    a.href = c.toDataURL('image/png');
    a.click();
  };

  // Phones that can share pictures (most Android browsers) get the share sheet, so the card can go
  // straight to a family WhatsApp group. Elsewhere the button is hidden and "Save as picture" remains.
  const [canShare] = useState(() => typeof navigator !== 'undefined' && typeof navigator.canShare === 'function');
  const share = () => {
    const c = canvas.current;
    if (!c?.toBlob) return save();
    c.toBlob(async (blob) => {
      if (!blob) return save();
      const file = new File([blob], fileName, { type: 'image/png' });
      if (!navigator.canShare?.({ files: [file] })) return save();
      try {
        await navigator.share({ files: [file], title: 'Shafi Shifa family keepsake' });
      } catch {
        /* the person closed the share sheet: nothing to do */
      }
    }, 'image/png');
  };

  const field = 'w-full min-h-11 px-3 rounded-lg border border-stone-300 bg-white text-sm text-stone-900';
  return (
    <section id="family-keepsake" className="max-w-[1280px] mx-auto px-4 sm:px-8" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="keepsake-title">
      <div className="rounded-2xl border border-stone-300 bg-white p-5 sm:p-8 shadow-sm grid gap-6 lg:grid-cols-2 items-start">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            {ur ? <span className="font-urdu normal-case tracking-normal">خاندانی یادگار</span> : 'Family keepsake'}
          </p>
          <h2 id="keepsake-title" className={`font-gazette text-2xl sm:text-3xl font-bold text-stone-900${uf}`}>
            {ur ? 'گزٹ میں آپ کا خاندان' : 'Your family in the Gazette'}
          </h2>
          <p className={`text-sm text-stone-600 leading-relaxed${uf}`}>
            {ur
              ? 'کسی بزرگ کا نام اور شہر لکھیں، ایک یادگار کارڈ آپ کے فون پر ہی بن جائے گا۔ یہ یادگار ہے، تاریخی ریکارڈ نہیں۔ کچھ بھی محفوظ یا بھیجا نہیں جاتا۔'
              : 'Type an elder’s name and town to make a keepsake card on your own device. It is a keepsake, not a historical record, and nothing you type is saved or sent.'}
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="sm:col-span-2 space-y-1">
              <span className={`block text-xs font-semibold text-stone-700${uf}`}>{ur ? 'نام' : 'Name'}</span>
              <input className={field} value={name} maxLength={48} onChange={(e) => setName(e.target.value)} placeholder="e.g. Master Ghulam Rasool" />
            </label>
            <label className="space-y-1">
              <span className={`block text-xs font-semibold text-stone-700${uf}`}>{ur ? 'سال (اختیاری)' : 'Year (optional)'}</span>
              <input className={field} value={year} inputMode="numeric" maxLength={4} onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))} placeholder="1960" />
            </label>
            <label className="sm:col-span-3 space-y-1">
              <span className={`block text-xs font-semibold text-stone-700${uf}`}>{ur ? 'شہر یا گاؤں' : 'Town or village'}</span>
              <input className={field} value={town} maxLength={40} onChange={(e) => setTown(e.target.value)} />
            </label>
          </div>
          <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-2 min-h-11 px-5 rounded-lg bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span className={uf}>{ur ? 'تصویر محفوظ کریں' : 'Save as picture'}</span>
          </button>
          {canShare && (
            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-2 min-h-11 px-5 rounded-lg border border-emerald-800 bg-emerald-50 text-emerald-950 text-sm font-semibold hover:bg-emerald-100"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span className={uf}>{ur ? 'خاندان کو بھیجیں' : 'Share with family'}</span>
            </button>
          )}
          </div>
        </div>
        <div className="border border-stone-300 bg-stone-200 p-2">
          <canvas
            ref={canvas}
            width={620}
            height={320}
            className="w-full h-auto block"
            role="img"
            aria-label={ur ? 'یادگار کارڈ کا نمونہ' : 'Keepsake card preview'}
          />
        </div>
      </div>
    </section>
  );
};
