import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextField } from './TextField';

describe('TextField', () => {
  it('is named by its label and describes its error', () => {
    render(<TextField label="Email" error="Escribe un email válido." />);

    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Escribe un email válido.');
  });

  it('can take several lines, and is valid without an error', () => {
    render(<TextField label="Mensaje" multiline />);

    const area = screen.getByRole('textbox', { name: 'Mensaje' });
    expect(area.tagName).toBe('TEXTAREA');
    expect(area).toBeValid();
  });
});
