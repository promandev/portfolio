import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { sections } from '../../stories/navigation';
import { SectionNav } from './SectionNav';

describe('SectionNav', () => {
  it('offers every section inline and in the menu', () => {
    render(<SectionNav label="Secciones" menuLabel="Menú" items={sections} />);

    for (const { label, href } of sections) {
      const links = screen.getAllByRole('link', { name: label, hidden: true });
      expect(links).toHaveLength(2);
      for (const link of links) expect(link).toHaveAttribute('href', href);
    }
  });

  it('closes the menu once a section is chosen', () => {
    render(<SectionNav label="Secciones" menuLabel="Menú" items={sections} />);
    const menu = screen.getByText('Menú').closest('details');
    menu?.setAttribute('open', '');
    const [, menuLink] = screen.getAllByRole('link', { name: 'Proyectos', hidden: true });

    if (menuLink) fireEvent.click(menuLink);

    expect(menu).not.toHaveAttribute('open');
  });
});
