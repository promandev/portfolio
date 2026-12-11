import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ServiceEntry } from './ServiceEntry';

describe('ServiceEntry', () => {
  it('lists the projects of an employer, with the note shared by them', () => {
    render(
      <ol>
        <ServiceEntry
          company="Grupo SADE"
          jobTitle="Developer"
          location="Madrid"
          period="2021 – 2024"
          projects={[{ client: 'AXPO', period: '2023' }]}
          note={{ label: 'En varios proyectos', text: 'Scrum' }}
        />
      </ol>,
    );

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Grupo SADE');
    expect(screen.getByText('AXPO')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('En varios proyectos');
  });
});
