import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { SparkPremiumGatewayConsole } from '../components/SparkPremiumGatewayConsole';
import { SHIFA_PHARM_CATALOG } from '../data/departments';

afterEach(cleanup);

describe('ShafiPharm Express', () => {
  it('adds the chosen product to the cart', () => {
    const onAddToCart = vi.fn();
    render(
      <SparkPremiumGatewayConsole
        lang="en"
        activeGateway="shafipharm"
        onSelectGateway={vi.fn()}
        onAddToCart={onAddToCart}
        onOpenPrescriptionModal={vi.fn()}
        onBookDoctor={vi.fn()}
      />
    );
    const addButtons = screen.getAllByRole('button', { name: /^Add$/ });
    expect(addButtons.length).toBeGreaterThan(0);
    fireEvent.click(addButtons[0]);
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(SHIFA_PHARM_CATALOG.map((p) => p.id)).toContain(onAddToCart.mock.calls[0][0].id);
  });
});
