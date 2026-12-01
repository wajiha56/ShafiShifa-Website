import React from 'react';
import { shafipharmLink } from '../config';

/** Link to a product on ShafiPharm. While ShafiPharm is not live, renders plain text (no dead links). */
export const ShafiPharmLink: React.FC<{ productId: string; className?: string; title?: string; children: React.ReactNode }> = ({
  productId,
  className,
  title = 'Open on ShafiPharm',
  children,
}) => {
  const href = shafipharmLink(productId);
  return href ? (
    <a href={href} target="_blank" rel="noopener" className={className} title={title}>
      {children}
    </a>
  ) : (
    <span className={className} title="ShafiPharm opening soon">
      {children}
    </span>
  );
};
