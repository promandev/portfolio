import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HudFrame } from './HudFrame';

describe('HudFrame', () => {
  it('is a region named by its heading, with the decoration hidden', () => {
    render(
      <HudFrame code="SEC-01" aria-labelledby="title">
        <h2 id="title">Proyectos</h2>
      </HudFrame>,
    );

    const plate = screen.getByRole('region', { name: 'Proyectos' });
    expect(screen.getByText('SEC-01')).toHaveAttribute('aria-hidden', 'true');
    for (const corner of plate.querySelectorAll('svg')) {
      expect(corner).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('can be another element', () => {
    render(<HudFrame as="article">Colliers</HudFrame>);

    expect(screen.getByRole('article')).toHaveTextContent('Colliers');
  });
});
