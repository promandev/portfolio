import { fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HologramBackdrop } from './HologramBackdrop';

class FakeIntersectionObserver {
  observe = vi.fn();
  disconnect = vi.fn();
}

const stubDevice = (matching?: string, screen = { width: 1920, height: 1080 }) => {
  vi.stubGlobal('screen', screen);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matching !== undefined && query.includes(matching),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
};

describe('HologramBackdrop', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal('WebGL2RenderingContext', {});
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: 8 });
  });

  it('starts the scene on a tablet only once the visitor interacts', () => {
    stubDevice('pointer: coarse', { width: 768, height: 1024 });
    const renderLive = vi.fn(() => <canvas />);
    render(<HologramBackdrop renderLive={renderLive} />);

    expect(renderLive).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Shift' });
    expect(renderLive).toHaveBeenCalledWith({ quality: 'low', paused: false });
  });

  it('keeps the static sky on a phone, even after the visitor interacts', () => {
    stubDevice('pointer: coarse', { width: 390, height: 844 });
    const renderLive = vi.fn(() => <canvas />);
    const { container } = render(<HologramBackdrop renderLive={renderLive} />);

    fireEvent.keyDown(window, { key: 'Shift' });
    expect(renderLive).not.toHaveBeenCalled();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('starts the scene on its own on a capable computer, once the page is idle', async () => {
    stubDevice();
    const renderLive = vi.fn(() => <canvas />);
    render(<HologramBackdrop renderLive={renderLive} />);

    await vi.waitFor(() => {
      expect(renderLive).toHaveBeenCalledWith({ quality: 'high', paused: false });
    });
  });

  it('keeps only the static sky, hidden from screen readers, with reduced motion', () => {
    stubDevice('reduced-motion');
    const renderLive = vi.fn(() => <canvas />);
    const { container } = render(<HologramBackdrop renderLive={renderLive} />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(renderLive).not.toHaveBeenCalled();
  });
});
