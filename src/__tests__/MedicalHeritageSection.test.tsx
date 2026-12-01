import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MedicalHeritageSection, HERITAGE_TIMELINE, GAMA_TIMELINE } from '../components/MedicalHeritageSection';

afterEach(cleanup);

describe('MedicalHeritageSection', () => {
  it('renders the English heading and every milestone year', () => {
    render(<MedicalHeritageSection lang="en" />);
    expect(screen.getByRole('heading', { name: /Gujranwala's Medical Heritage/i })).toBeTruthy();
    for (const item of HERITAGE_TIMELINE) {
      expect(screen.getByText(item.year)).toBeTruthy();
    }
    expect(screen.getAllByText(/Rahim Bakhsh Sultani Wala/).length).toBeGreaterThan(0);
  });

  it('lists the corrected Gama timeline', () => {
    render(<MedicalHeritageSection lang="en" />);
    const list = screen.getByRole('list', { name: 'The Great Gama' });
    expect(list.querySelectorAll('li').length).toBe(GAMA_TIMELINE.length);
    expect(screen.getByText(/At 17, draws/)).toBeTruthy();
  });

  it('switches to Urdu, right to left', () => {
    const { container } = render(<MedicalHeritageSection lang="ur" />);
    expect(screen.getByRole('heading', { name: 'گوجرانوالہ کا طبی ورثہ' })).toBeTruthy();
    expect(container.querySelector('section')?.getAttribute('dir')).toBe('rtl');
  });
});
