import { act, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createJourney } from '../../utils/journey';
import { TargetingHud } from './TargetingHud';

const stages = ['Proyectos', 'Trayectoria', 'Arsenal', 'Contacto'];
const labels = { stageLabel: 'Tramo', advanceLabel: 'Avance', lockedLabel: 'Objetivo fijado' };

describe('TargetingHud', () => {
  it('is hidden from assistive technology and holds nothing to focus or click', () => {
    const { container } = render(
      <TargetingHud journey={createJourney()} stages={stages} {...labels} />,
    );

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
  });

  it('follows the journey without rendering again', () => {
    const journey = createJourney();
    const { container } = render(<TargetingHud journey={journey} stages={stages} {...labels} />);
    expect(container).toHaveTextContent('Tramo 01/04 · Proyectos · Avance 000');

    act(() => {
      journey.setProgress(0.5);
      journey.setStage(2);
    });
    expect(container).toHaveTextContent('Tramo 03/04 · Arsenal · Avance 050');

    act(() => {
      journey.setStage(9);
    });
    expect(container).toHaveTextContent('Tramo 04/04 · Contacto');
  });

  it('marks the target as locked once the journey says so', () => {
    const journey = createJourney();
    const { getByText } = render(<TargetingHud journey={journey} stages={stages} {...labels} />);
    expect(getByText('Objetivo fijado')).toHaveAttribute('data-locked', 'false');

    act(() => {
      journey.setLocked(true);
    });
    expect(getByText('Objetivo fijado')).toHaveAttribute('data-locked', 'true');
  });
});
