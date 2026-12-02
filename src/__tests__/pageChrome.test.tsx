import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { ReadingLine, PageSwitch, PhoneBottomBar } from '../components/PageChrome';

afterEach(cleanup);

describe('Page chrome', () => {
  it('keeps Rescue 1122 one tap away in the phone bottom bar', () => {
    const onGo = vi.fn();
    render(<PhoneBottomBar lang="en" view="care" onGo={onGo} />);
    expect(screen.getByRole('link', { name: 'Call Rescue 1122' }).getAttribute('href')).toBe('tel:1122');
    fireEvent.click(screen.getByRole('button', { name: /Doctors/ }));
    expect(onGo).toHaveBeenCalledWith('doctors');
  });

  it('switches between the two views of the home page', () => {
    const onChange = vi.fn();
    render(<PageSwitch lang="en" view="care" onChange={onChange} />);
    expect(screen.getByRole('button', { name: /Find care and book/ }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /Heritage, Gazette and partners/ }));
    expect(onChange).toHaveBeenCalledWith('heritage');
  });

  it('draws a reading line that screen readers skip', () => {
    render(<ReadingLine />);
    expect(screen.getByTestId('reading-line').getAttribute('aria-hidden')).toBe('true');
  });
});
