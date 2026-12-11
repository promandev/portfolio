import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Blueprint } from './Blueprint';

const props = {
  titleId: 'title',
  title: 'Colliers',
  subtitle: 'Engineer',
  missionLabel: 'Misión',
  mission: [{ key: '1', content: 'Maps' }],
  layersLabel: 'Capas',
};

describe('Blueprint', () => {
  it('is an article headed by the client, with its mission and layers', () => {
    render(<Blueprint {...props} layers={[{ name: 'API', technologies: ['Koa'] }]} />);

    expect(screen.getByRole('article', { name: 'Colliers' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Colliers');
    expect(screen.getByRole('heading', { level: 2, name: 'Capas' })).toBeInTheDocument();
    expect(screen.getByText('Koa')).toBeInTheDocument();
  });

  it('drops the layers when there are none', () => {
    render(<Blueprint {...props} headingLevel="h2" layers={[]} />);

    expect(screen.queryByText('Capas')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Misión' })).toBeInTheDocument();
  });
});
