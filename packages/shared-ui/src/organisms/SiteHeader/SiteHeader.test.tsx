import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './SiteHeader';

describe('SiteHeader', () => {
  it('names the home link with the full name', () => {
    render(
      <SiteHeader
        homeHref="/es"
        shortName="PRL"
        fullName="Pablo Román Lorente"
        navigation={<span>Secciones</span>}
        tools={<span>ES</span>}
      />,
    );

    expect(screen.getByRole('link', { name: 'Pablo Román Lorente' })).toHaveAttribute(
      'href',
      '/es',
    );
    expect(screen.getByRole('banner')).toHaveTextContent('Secciones');
  });
});
