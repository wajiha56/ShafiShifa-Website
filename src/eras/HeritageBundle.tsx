/**
 * Everything that needs the Gazette look, in one lazily loaded chunk. Importing this module brings the
 * heritage fonts and eras.css with it, so they never load on the first (triage) paint.
 */
import '../styles/fonts-heritage.css';
import './eras.css';
import '../styles/gazette-extras.css';
import React from 'react';
import { MedicalHeritageSection } from '../components/MedicalHeritageSection';
import { RemediesColumn } from '../gazette/RemediesColumn';
import { FamilyKeepsake } from '../gazette/FamilyKeepsake';

export { SeasonalNotice } from '../gazette/SeasonalNotice';
export { GamaComic } from './GamaComic';
export { RootsSpread } from './RootsSpread';
export { PressPlate } from './PressPlate';

/** Edition III's body: sourced medical heritage, old sayings and the family keepsake. */
export function HeritageSections({ lang }: { lang: 'en' | 'ur' }) {
  return (
    <>
      <MedicalHeritageSection lang={lang} />
      <div className="space-y-16 sm:space-y-20 pt-16 sm:pt-20">
        <RemediesColumn lang={lang} />
        <FamilyKeepsake lang={lang} />
      </div>
    </>
  );
}

export default HeritageSections;
