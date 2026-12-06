import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { DeleteAccountPage } from '../components/DeleteAccountPage';

afterEach(cleanup);

describe('T-03: /delete-account bilingual page', () => {
  it('renders English + Urdu (شافی شفا), deleted-data details, owner legal TODO, 48-hour target, and >=44px controls', () => {
    const { container } = render(
      <DeleteAccountPage
        delName=""
        delIdentifier=""
        delReason=""
        delStatus=""
        onChangeName={vi.fn()}
        onChangeIdentifier={vi.fn()}
        onChangeReason={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    // Bilingual English + Urdu brand (شافی شفا) in Nastaliq RTL
    expect(screen.getByRole('heading', { name: /Request Account Deletion — Shafi Shifa/i })).toBeTruthy();
    const urduBlocks = container.querySelectorAll('[lang="ur"][dir="rtl"].font-urdu');
    expect(urduBlocks.length).toBeGreaterThanOrEqual(4);
    expect(container.textContent).toContain('شافی شفا');

    // 48-hour target in both English and Urdu
    expect(container.textContent).toMatch(/48 hours/i);
    expect(container.textContent).toContain('48 گھنٹوں');

    // Explains what is deleted
    expect(screen.getByRole('heading', { name: /What is deleted/i })).toBeTruthy();
    expect(container.textContent).toMatch(/Firebase Authentication/i);

    // Honest owner TODO for legal retention (never invented)
    expect(screen.getByRole('heading', { name: /What may be kept by law/i })).toBeTruthy();
    expect(container.textContent).toMatch(/TODO \(owner/i);
    expect(container.textContent).toContain('TODO (مالک کے لیے');

    // Emergency pointer to Rescue 1122
    const emergencyLink = screen.getByRole('link', { name: /Rescue 1122/i });
    expect(emergencyLink.getAttribute('href')).toBe('tel:1122');

    // Tap targets at least 44px
    const submitBtn = screen.getByRole('button', { name: /Submit Deletion Request/i });
    expect(submitBtn.className).toContain('min-h-[44px]');
    expect(screen.getByPlaceholderText('Full Name').className).toContain('min-h-[44px]');
    expect(screen.getByPlaceholderText('Registered Email or Phone').className).toContain('min-h-[44px]');
  });
});
