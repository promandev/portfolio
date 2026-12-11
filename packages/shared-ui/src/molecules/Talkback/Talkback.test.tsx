import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Talkback } from './Talkback';

describe('Talkback', () => {
  it('pairs every value with its label', () => {
    render(<Talkback items={[{ label: 'Ahora', value: 'Colliers' }]} />);

    expect(screen.getByRole('term')).toHaveTextContent('Ahora');
    expect(screen.getByRole('definition')).toHaveTextContent('Colliers');
  });
});
