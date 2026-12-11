import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Chip } from './Chip';

describe('Chip', () => {
  it('is an item of a list', () => {
    render(
      <ul>
        <Chip>Mapbox GL</Chip>
      </ul>,
    );

    expect(screen.getByRole('listitem')).toHaveTextContent('Mapbox GL');
  });
});
