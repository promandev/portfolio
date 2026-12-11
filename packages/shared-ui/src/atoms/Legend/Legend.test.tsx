import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
});
