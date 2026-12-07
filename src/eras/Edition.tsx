import React, { useEffect, useRef, useState } from 'react';
import { editionAnchor, getEdition, type Edition as EditionData, type EditionId } from './eras';
import { PHOTO_DIR, photosFor, type PeriodPhoto as PhotoData } from './periodPhotos';
import { revealSection } from '../lib/pageView';

type Lang = 'en' | 'ur';

/** A captioned period photograph, or an engraved "Photograph to come" frame while the slot is empty. */
export const PeriodPhoto: React.FC<{ photo: PhotoData; lang: Lang }> = ({ photo, lang }) => {
  const ur = lang === 'ur';
  const caption = ur ? photo.caption.ur : photo.caption.en;
  return (
    <figure className="period-photo" data-photo-slot={photo.id} data-filled={photo.file ? 'true' : 'false'}>
      {photo.file ? (
        <img src={PHOTO_DIR + photo.file} alt={caption} width={704} height={528} loading="lazy" decoding="async" />
      ) : (
        <div className="period-photo-empty">
          <span className="period-photo-label">{ur ? 'تصویر جلد شائع ہوگی' : 'Photograph to come'}</span>
          <span className={`period-photo-subject${ur ? ' font-urdu' : ''}`}>{ur ? photo.subject.ur : photo.subject.en}</span>
        </div>
      )}
      <figcaption className={ur ? 'font-urdu' : undefined}>
        {caption}
        {photo.file && photo.impression && (
          <span className="period-photo-credit"> · {ur ? 'مصور کا تصور، اصل تصویر نہیں' : 'Artist’s impression, not a photograph'}</span>
        )}
        {photo.file && photo.credit && <span className="period-photo-credit"> · {photo.credit}</span>}
      </figcaption>
    </figure>
  );
};

/**
 * The Echo: one line of the past set beside what it became. It sits outside the print filter,
 * so the "Now" half shows in colour inside every black-and-white edition.
 */
export const EditionEcho: React.FC<{ edition: EditionData; lang: Lang }> = ({ edition, lang }) => {
  if (!edition.echo) return null;
  const ur = lang === 'ur';
  const t = (b: { en: string; ur: string }) => (ur ? b.ur : b.en);
  const { then, now, cta, target } = edition.echo;
  return (
    <aside className="edition-echo" dir={ur ? 'rtl' : 'ltr'} aria-label={ur ? 'تب اور اب' : 'Then and now'}>
      <div className="echo-then">
        <span className="echo-kicker">
          {ur ? 'تب' : 'Then'} · {edition.id}
        </span>
        <p className={ur ? 'font-urdu' : undefined}>{t(then)}</p>
      </div>
      <div className="echo-seam" aria-hidden="true" />
      <div className="echo-now">
        <span className="echo-kicker">{ur ? 'اب' : 'Now'} · 2026</span>
        <p className={ur ? 'font-urdu' : undefined}>{t(now)}</p>
        <a
          className="echo-cta"
          href={`#${target}`}
          onClick={(e) => {
            // revealSection switches to the view that holds the section and loads it first, so the link
            // works from either view (a plain scroll did nothing when the section was hidden).
            if (!document.getElementById(target)) return;
            e.preventDefault();
            revealSection(target);
          }}
        >
          <span className={ur ? 'font-urdu' : undefined}>{t(cta)}</span>
          <span aria-hidden="true">{ur ? '←' : '→'}</span>
        </a>
      </div>
    </aside>
  );
};

/** The front page of one edition: dateline, masthead, lead story and photo plates. */
export const EditionMasthead: React.FC<{ edition: EditionData; lang: Lang; first?: boolean }> = ({
  edition,
  lang,
  first,
}) => {
  const ur = lang === 'ur';
  const t = (b: { en: string; ur: string }) => (ur ? b.ur : b.en);
  const photos = photosFor(edition.photos);
  return (
    <header className="edition-front" dir={ur ? 'rtl' : 'ltr'}>
      <div className="edition-dateline">
        <span>
          {ur ? 'ایڈیشن' : 'Edition'} {edition.numeral} · {t(edition.name)}
        </span>
        <span className={ur ? 'font-urdu' : undefined}>{t(edition.ear)}</span>
        <span>
          {ur ? 'گوجرانوالہ' : 'Gujranwala'} · {t(edition.span)}
        </span>
      </div>

      <div className="edition-masthead" role="presentation">
        {/* A <p>, not a heading: the hero keeps the page's only h1 for search engines. */}
        <p className={`edition-title${ur ? ' font-urdu' : ''}${first ? ' is-first' : ''}`}>{t(edition.masthead)}</p>
        {!ur && (
          <p className="edition-title-ur font-urdu" dir="rtl" lang="ur">
            {edition.masthead.ur}
          </p>
        )}
      </div>

      <div className={`edition-lead${photos.length ? '' : ' no-photos'}`}>
        <article className="edition-story">
          <h2 className={`edition-headline${ur ? ' font-urdu' : ''}`}>{t(edition.lead.headline)}</h2>
          <p className={`edition-body${ur ? ' font-urdu' : ''}`}>{t(edition.lead.body)}</p>
          {edition.lead.source && (
            <p className="edition-source">
              {ur ? 'ماخذ: ' : 'Source: '}
              {edition.lead.sourceUrl ? (
                <a href={edition.lead.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  {edition.lead.source}
                </a>
              ) : (
                edition.lead.source
              )}
            </p>
          )}
          {first && (
            <a className="edition-skip" href={`#${editionAnchor('today')}`}>
              {ur ? 'سیدھا آج کے ایڈیشن پر جائیں ↓' : 'Skip to today’s edition ↓'}
            </a>
          )}
        </article>
        {photos.length > 0 && (
          <div className="edition-plates" data-count={photos.length}>
            {photos.map((p) => (
              <PeriodPhoto key={p.id} photo={p} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </header>
  );
};

interface EditionProps {
  id: EditionId;
  lang: Lang;
  /** False in the Neon theme: the sections render as they are, with no eras. */
  enabled: boolean;
  /** First edition on the page: the largest masthead, and it carries the skip link. */
  first?: boolean;
  /** Printed after the black-and-white sheet, outside the print filter (the colour comic). */
  supplement?: React.ReactNode;
  /** Start as a short card (masthead, year, lead, what is inside) that opens on tap, so the page stays short.
   * The sections stay mounted but hidden, so every anchor id still exists; a link to one opens the card. */
  collapsible?: boolean;
  /** One line on the collapsed card saying what the edition holds, e.g. "All 40 departments and the city map". */
  contents?: { en: string; ur: string };
  children: React.ReactNode;
}

/**
 * One edition of the Time-Press. Wraps existing sections; the print filter in eras.css turns them
 * into that era's black and white, so the sections themselves need no changes.
 */
export const Edition: React.FC<EditionProps> = ({ id, lang, enabled, first, supplement, collapsible = false, contents, children }) => {
  const [open, setOpen] = useState(!collapsible);
  const rootRef = useRef<HTMLDivElement>(null);

  // revealSection() (menu links, the edition dial, search) announces its target with ss:lazy-mount
  // before it scrolls; open this card when the target is the edition or lives inside it.
  useEffect(() => {
    if (!collapsible || open) return;
    const holds = (targetId: string) =>
      targetId === editionAnchor(id) || Boolean(rootRef.current?.querySelector(`#${CSS.escape(targetId)}`));
    const onReveal = (e: Event) => {
      const targetId = (e as CustomEvent<string | undefined>).detail;
      if (typeof targetId === 'string' && targetId && holds(targetId)) setOpen(true);
    };
    const fromHash = () => {
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
      if (hash && holds(hash)) setOpen(true);
    };
    fromHash();
    window.addEventListener('ss:lazy-mount', onReveal);
    window.addEventListener('hashchange', fromHash);
    return () => {
      window.removeEventListener('ss:lazy-mount', onReveal);
      window.removeEventListener('hashchange', fromHash);
    };
  }, [collapsible, open, id]);

  if (!enabled) {
    return (
      <>
        {children}
        {supplement && <div className="max-w-[1280px] mx-auto px-4 sm:px-8">{supplement}</div>}
      </>
    );
  }
  const edition = getEdition(id);
  const ur = lang === 'ur';
  const collapsed = collapsible && !open;
  const t = (b: { en: string; ur: string }) => (ur ? b.ur : b.en);
  return (
    <div
      ref={rootRef}
      id={editionAnchor(id)}
      className={`edition${edition.modern ? ' edition-modern' : ''}${collapsed ? ' edition-collapsed' : ''}`}
      data-edition={id}
      aria-label={`${ur ? 'ایڈیشن' : 'Edition'} ${edition.numeral}: ${t(edition.name)}`}
      role="region"
    >
      {!first && <div className="edition-tear" aria-hidden="true" />}
      {/* The thread of care: one gold line through every edition, the only gold before Today */}
      <div className="edition-thread" aria-hidden="true">
        <span className="edition-thread-node" data-year={edition.modern ? "2026" : String(edition.year)} />
      </div>
      <div className="edition-print">
        {collapsed ? (
          <div className="edition-card" dir={ur ? 'rtl' : 'ltr'}>
            <div className="min-w-0">
              <p className="edition-card-kicker">
                {ur ? 'ایڈیشن' : 'Edition'} {edition.numeral} · <span className="tabular-nums">{edition.year}</span>
              </p>
              <p className={`edition-card-title${ur ? ' font-urdu' : ''}`}>{t(edition.masthead)}</p>
              <p className={`edition-card-lead${ur ? ' font-urdu' : ''}`}>{t(edition.lead.headline)}</p>
              {contents && <p className={`edition-card-contents${ur ? ' font-urdu' : ''}`}>{t(contents)}</p>}
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={false}
              aria-controls={`${editionAnchor(id)}-body`}
              className={`edition-card-open${ur ? ' font-urdu' : ''}`}
            >
              {ur ? 'یہ ایڈیشن پڑھیں' : 'Read this edition'}
            </button>
          </div>
        ) : (
          <EditionMasthead edition={edition} lang={lang} first={first} />
        )}
        <div className="edition-sections" id={`${editionAnchor(id)}-body`} hidden={collapsed}>
          {children}
        </div>
      </div>
      <div hidden={collapsed}>
        <EditionEcho edition={edition} lang={lang} />
        {supplement && <div className="edition-supplement">{supplement}</div>}
      </div>
    </div>
  );
};

/** Floating "Back to care" button shown only while a vintage edition (1854–1975) is in view. */
export const BackToCare: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [visible, setVisible] = useState(false);
  const ur = lang === 'ur';

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-edition]:not([data-edition="today"])'));
    if (nodes.length === 0) return;

    const active = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) active.add(entry.target);
          else active.delete(entry.target);
        }
        setVisible(active.size > 0);
      },
      { threshold: 0.05 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  if (!visible) return null;

  const handleClick = () => {
    const target = document.getElementById('triage-search');
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth' });
    const input = target.querySelector<HTMLInputElement>('input[type="search"], input[type="text"]');
    if (input) window.setTimeout(() => input.focus(), 300);
  };

  return (
    <button
      type="button"
      data-no-print
      dir={ur ? 'rtl' : 'ltr'}
      onClick={handleClick}
      className={`back-to-care${ur ? ' font-urdu' : ''}`}
    >
      <span aria-hidden="true">↑</span>
      <span>{ur ? 'علاج کی طرف واپس' : 'Back to care'}</span>
    </button>
  );
};
