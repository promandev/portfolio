import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('is a plain button unless told otherwise', () => {
    render(<Button>Ver proyectos</Button>);

    expect(screen.getByRole('button', { name: 'Ver proyectos' })).toHaveAttribute('type', 'button');
  });

  it('can submit a form', () => {
    render(<Button type="submit">Enviar</Button>);

    expect(screen.getByRole('button', { name: 'Enviar' })).toHaveAttribute('type', 'submit');
  });
});
