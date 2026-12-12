import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TrenchInterlude } from './TrenchInterlude';

describe('TrenchInterlude', () => {
  it('names the section ahead and its place in the run, hidden from assistive technology', () => {
    const { container } = render(
      <TrenchInterlude stage={2} stages={4} stageLabel="Tramo" name="Trayectoria" />,
    );

    const root = container.firstElementChild;
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).toHaveAttribute('data-trench-interlude');
    expect(root).toHaveTextContent('Tramo 02 / 04');
    expect(root).toHaveTextContent('Trayectoria');
    expect(container.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
  });

  it('is open sky when there is no section to name', () => {
    const { container } = render(<TrenchInterlude stage={4} stages={4} stageLabel="Tramo" />);
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });
});
