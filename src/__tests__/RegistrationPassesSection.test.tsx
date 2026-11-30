import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { RegistrationPassesSection } from '../components/RegistrationPassesSection';

afterEach(cleanup);

function setup() {
  const props = {
    lang: 'en' as const,
    onOpenCivilianPass: vi.fn(),
    onOpenDoctorPass: vi.fn(),
    onNavigate: vi.fn(),
  };
  render(<RegistrationPassesSection {...props} />);
  return props;
}

describe('RegistrationPassesSection', () => {
  it('links each footer item to its legal page', () => {
    const props = setup();
    const routes: Record<string, string> = {
      'Medical Disclaimer': '/medical-disclaimer',
      'Privacy Policy': '/privacy-policy',
    };
    for (const [label, route] of Object.entries(routes)) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(label, 'i') }));
      expect(props.onNavigate).toHaveBeenCalledWith(route);
    }
  });
});

describe('RegistrationPassesSection pass buttons', () => {
  it('opens the civilian and doctor passes', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: /Issue Civilian Pass/i }));
    fireEvent.click(screen.getByRole('button', { name: /Apply as PMDC Doctor/i }));
    expect(props.onOpenCivilianPass).toHaveBeenCalledTimes(1);
    expect(props.onOpenDoctorPass).toHaveBeenCalledTimes(1);
  });
});
