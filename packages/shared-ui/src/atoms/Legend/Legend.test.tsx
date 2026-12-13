import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Legend } from './Legend';

describe('Legend', () => {
  it('is a heading, second level by default', () => {
    render(
      <>
        <Legend>Arsenal</Legend>
        <Legend as="h3">Contacto</Legend>
      </>,
    );

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Arsenal');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Contacto');
  });

  it('keeps its name while the title scrambles into view', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    render(<Legend scramble>Arsenal</Legend>);

    expect(screen.getByRole('heading', { name: 'Arsenal' })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
