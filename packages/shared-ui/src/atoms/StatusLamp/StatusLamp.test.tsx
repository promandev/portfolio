import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusLamp } from './StatusLamp';

describe('StatusLamp', () => {
  it('is hidden from screen readers', () => {
    const { container } = render(<StatusLamp tone="now" />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
});
