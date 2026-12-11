import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Text } from './Text';

describe('Text', () => {
  it('renders the requested element', () => {
    render(
      <Text as="h1" variant="display">
        Pablo Román Lorente
      </Text>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pablo Román Lorente');
  });
});
