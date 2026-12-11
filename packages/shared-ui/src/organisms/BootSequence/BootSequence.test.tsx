import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { sections } from '../../stories/navigation';
import { BootSequence } from './BootSequence';

const view = () =>
  render(
    <>
      <BootSequence
        title="Iniciando sistemas"
        onlineLabel="En línea"
        skipLabel="Saltar"
        systems={sections}
      />
      <a href="#content">Contenido</a>
    </>,
  );

const skipButton = () => screen.queryByRole('button', { name: 'Saltar' });

describe('BootSequence', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('shows once per session', () => {
    const first = view();
    expect(skipButton()).toBeInTheDocument();
    first.unmount();

    view();
    expect(skipButton()).not.toBeInTheDocument();
  });

  it('closes with its button', () => {
    view();
    fireEvent.click(screen.getByRole('button', { name: 'Saltar' }));

    expect(skipButton()).not.toBeInTheDocument();
  });

  it('closes with Escape', () => {
    view();
    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(skipButton()).not.toBeInTheDocument();
  });

  it('closes when the focus moves elsewhere', () => {
    view();
    screen.getByRole('button', { name: 'Saltar' }).focus();
    expect(skipButton()).toBeInTheDocument();

    screen.getByRole('link', { name: 'Contenido' }).focus();
    expect(skipButton()).not.toBeInTheDocument();
  });
});
