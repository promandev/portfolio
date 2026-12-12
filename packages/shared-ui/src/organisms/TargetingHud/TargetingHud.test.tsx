import { act, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createJourney } from '../../utils/journey';
import { TargetingHud } from './TargetingHud';

const labels = { lockedLabel: 'Objetivo fijado' };

describe('TargetingHud', () => {
  it('is hidden from assistive technology and holds nothing to focus or click', () => {
    const { container } = render(<TargetingHud journey={createJourney()} {...labels} />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
  });

  it('follows the journey without rendering again, marking the lock once it says so', () => {
    const journey = createJourney();
    const { getByText } = render(<TargetingHud journey={journey} {...labels} />);
    expect(getByText('Objetivo fijado')).toHaveAttribute('data-locked', 'false');

    act(() => {
      journey.setLocked(true);
    });
    expect(getByText('Objetivo fijado')).toHaveAttribute('data-locked', 'true');
  });
});
