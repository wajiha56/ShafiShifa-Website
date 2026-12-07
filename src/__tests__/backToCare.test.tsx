import React from 'react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { BackToCare } from '../eras/Edition';

let observerCallback: IntersectionObserverCallback | null = null;

class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds = [];
  constructor(cb: IntersectionObserverCallback) {
    observerCallback = cb;
  }
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  takeRecords = () => [];
}

describe('BackToCare', () => {
  const originalIO = globalThis.IntersectionObserver;

  beforeEach(() => {
    observerCallback = null;
    globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    globalThis.IntersectionObserver = originalIO;
    document.body.innerHTML = '';
  });

  it('renders the English label when a vintage edition is in view', () => {
    const edition = document.createElement('div');
    edition.setAttribute('data-edition', '1854');
    document.body.appendChild(edition);

    render(<BackToCare lang="en" />);
    act(() => {
      observerCallback?.([{ isIntersecting: true, target: edition } as unknown as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    expect(screen.getByRole('button', { name: /Back to care/i })).toBeTruthy();
  });

  it('renders the Urdu label when a vintage edition is in view', () => {
    const edition = document.createElement('div');
    edition.setAttribute('data-edition', '1947');
    document.body.appendChild(edition);

    render(<BackToCare lang="ur" />);
    act(() => {
      observerCallback?.([{ isIntersecting: true, target: edition } as unknown as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    expect(screen.getByRole('button', { name: /علاج کی طرف واپس/ })).toBeTruthy();
  });
});

describe('collapsible Edition', () => {
  it('starts as a short card, keeps anchors in the page, and opens on tap', async () => {
    const { Edition } = await import('../eras/Edition');
    const { fireEvent } = await import('@testing-library/react');
    render(
      <Edition id="1893" lang="en" enabled collapsible contents={{ en: 'Inside: all 40 departments', ur: 'اندر: تمام 40 شعبے' }}>
        <section id="departments">Directory</section>
      </Edition>,
    );
    expect(document.getElementById('departments')).toBeTruthy();
    expect(document.getElementById('departments')!.closest('[hidden]')).toBeTruthy();
    expect(screen.getByText('Inside: all 40 departments')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Read this edition' }));
    expect(document.getElementById('departments')!.closest('[hidden]')).toBeNull();
  });

  it('opens when a link reveals a section inside it', async () => {
    const { Edition } = await import('../eras/Edition');
    render(
      <Edition id="1947" lang="ur" enabled collapsible>
        <section id="gateways">Services</section>
      </Edition>,
    );
    expect(screen.getByRole('button', { name: 'یہ ایڈیشن پڑھیں' })).toBeTruthy();
    act(() => {
      window.dispatchEvent(new CustomEvent('ss:lazy-mount', { detail: 'gateways' }));
    });
    expect(document.getElementById('gateways')!.closest('[hidden]')).toBeNull();
  });
});
