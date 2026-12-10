import React from 'react';
import '../../styles/honeycomb.css';

export type ConsoleTone = 'live' | 'soon' | 'plain';

export interface ConsoleLine {
  label: React.ReactNode;
  value: React.ReactNode;
  tone?: ConsoleTone;
}

/**
 * A console-style panel in the honeycomb theme: a dark glass card with a title bar of three hexagon
 * lights, a status pill, and tidy label/value rows. Plain text only, so screen readers read it as a list.
 * Use it for status read-outs (where we are open, what is live), never for medical results.
 */
export const HexConsole: React.FC<{
  title: React.ReactNode;
  status?: { text: React.ReactNode; tone: ConsoleTone };
  lines?: ConsoleLine[];
  lang: 'en' | 'ur';
  children?: React.ReactNode;
  className?: string;
  labelledBy?: string;
}> = ({ title, status, lines, lang, children, className, labelledBy }) => {
  const ur = lang === 'ur';
  return (
    <div className={`hc-console${className ? ` ${className}` : ''}`} dir={ur ? 'rtl' : 'ltr'} role="group" aria-labelledby={labelledBy}>
      <div className="hc-console-bar">
        <span className="hc-console-leds" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span id={labelledBy} className={`hc-console-title${ur ? ' font-urdu' : ''}`}>
          {title}
        </span>
        {status && (
          <span className={`hc-pill hc-pill-${status.tone}${ur ? ' font-urdu' : ''}`}>
            {status.tone === 'live' && <span className="hc-live-dot" aria-hidden="true" />}
            {status.text}
          </span>
        )}
      </div>
      {lines && lines.length > 0 && (
        <dl className="hc-console-lines">
          {lines.map((l, i) => (
            <div key={i} className={`hc-line hc-line-${l.tone ?? 'plain'}`}>
              <dt className={ur ? 'font-urdu' : undefined}>{l.label}</dt>
              <dd className={ur ? 'font-urdu' : undefined}>{l.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children && <div className="hc-console-body">{children}</div>}
    </div>
  );
};
