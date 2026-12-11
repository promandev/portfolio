import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SubsystemPlate } from './SubsystemPlate';

describe('SubsystemPlate', () => {
  it('lists the skills of a group without any figure', () => {
    render(<SubsystemPlate titleId="maps" title="Mapas" items={['Mapbox GL', 'H3']} />);

    const plate = screen.getByRole('article', { name: 'Mapas' });
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(plate.querySelector('[role="progressbar"], meter, progress')).toBeNull();
  });
});
