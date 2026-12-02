import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ReadingLine, RescueFab } from '../components/PageChrome';

afterEach(cleanup);

describe('Page chrome', () => {
  it('pins a Rescue 1122 call button', () => {
    render(<RescueFab lang="en" />);
    expect(screen.getByRole('link', { name: 'Call Rescue 1122' }).getAttribute('href')).toBe('tel:1122');
  });

  it('draws a reading line that screen readers skip', () => {
    render(<ReadingLine />);
    expect(screen.getByTestId('reading-line').getAttribute('aria-hidden')).toBe('true');
  });
});
