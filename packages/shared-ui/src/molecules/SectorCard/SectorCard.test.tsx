import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SectorCard } from './SectorCard';

const card = {
  href: '/colliers',
  name: 'Colliers',
  detail: 'Engineer',
  period: '2026',
  number: '01',
};

describe('SectorCard', () => {
  it('is one link named by the client, its role and dates, without the number', () => {
    render(<SectorCard {...card} />);

    const link = screen.getByRole('link', { name: 'Colliers Engineer 2026' });
    expect(link).toHaveAttribute('href', '/colliers');
  });

  it('leaves the detail out when compact, and marks the open one', () => {
    render(<SectorCard {...card} compact aria-current="page" />);

    expect(screen.queryByText('Engineer')).not.toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page');
  });
});
