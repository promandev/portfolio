import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('stays available to screen readers', () => {
    render(<VisuallyHidden>Español</VisuallyHidden>);

    expect(screen.getByText('Español')).toHaveClass('sr-only');
    expect(screen.getByText('Español')).not.toHaveAttribute('aria-hidden');
  });
});
