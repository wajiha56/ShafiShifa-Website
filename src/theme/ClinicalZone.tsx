import React from 'react';

/**
 * Wraps anything a patient reads under pressure: search, the live roster, doctor details, emergency strips.
 * Inside it (styles in src/styles/tokens.css): no neon glow, only the clinical fonts, Urdu at line-height 2.25,
 * and tabular numbers so times and fees line up.
 */
export function ClinicalZone({
  children,
  as: Tag = 'div',
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement> & { as?: 'div' | 'section' | 'main' | 'aside'; children?: React.ReactNode }) {
  return (
    <Tag data-clinical-zone="true" className={className} {...rest}>
      {children}
    </Tag>
  );
}
