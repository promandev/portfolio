import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { languages } from '../../stories/navigation';
import { SegmentedLinks } from './SegmentedLinks';

describe('SegmentedLinks', () => {
  it('names each option in full and marks the current one', () => {
    render(<SegmentedLinks label="Idioma" items={languages} />);

    const spanish = screen.getByRole('link', { name: 'Español' });
    const english = screen.getByRole('link', { name: 'English' });

    expect(screen.getByRole('navigation', { name: 'Idioma' })).toContainElement(spanish);
    expect(spanish).toHaveAttribute('aria-current', 'true');
    expect(english).not.toHaveAttribute('aria-current');
    expect(english).toHaveAttribute('hreflang', 'en');
    expect(english).toHaveAttribute('lang', 'en');
    expect(english).toHaveAttribute('href', '/en');
  });
});
