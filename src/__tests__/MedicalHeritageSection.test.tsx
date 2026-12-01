import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MedicalHeritageSection, HERITAGE_TIMELINE } from '../components/MedicalHeritageSection';

afterEach(cleanup);

describe('MedicalHeritageSection', () => {
  it('renders the English heading and every milestone year', () => {
    render(<MedicalHeritageSection lang="en" />);
    expect(screen.getByRole('heading', { name: /Gujranwala's Medical Heritage/i })).toBeTruthy();
    for (const item of HERITAGE_TIMELINE) {
      expect(screen.getByText(item.year)).toBeTruthy();
    }
    expect(screen.getByText(/Rahim Bakhsh Sultani Wala/)).toBeTruthy();
  });

  it('switches to Urdu, right to left', () => {
    const { container } = render(<MedicalHeritageSection lang="ur" />);
    expect(screen.getByRole('heading', { name: 'گوجرانوالہ کا طبی ورثہ' })).toBeTruthy();
    expect(container.querySelector('section')?.getAttribute('dir')).toBe('rtl');
  });
});
