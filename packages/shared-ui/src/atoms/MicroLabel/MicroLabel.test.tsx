import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MicroLabel } from './MicroLabel';

describe('MicroLabel', () => {
  it('is hidden from screen readers', () => {
    render(<MicroLabel>SEC-01</MicroLabel>);

    expect(screen.getByText('SEC-01')).toHaveAttribute('aria-hidden', 'true');
  });
});
