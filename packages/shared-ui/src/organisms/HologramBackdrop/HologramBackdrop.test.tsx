import { fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HologramBackdrop } from './HologramBackdrop';

class FakeIntersectionObserver {
  observe = vi.fn();
  disconnect = vi.fn();
}

describe('HologramBackdrop', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduced-motion'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('starts the scene on a touch screen only once the visitor interacts', () => {
    vi.stubGlobal('WebGL2RenderingContext', {});
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('pointer: coarse'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const renderLive = vi.fn(() => <canvas />);
    render(<HologramBackdrop renderLive={renderLive} />);

    expect(renderLive).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Shift' });
    expect(renderLive).toHaveBeenCalledWith({ quality: 'low', paused: false });
  });

  it('starts the scene on its own on a capable computer, once the page is idle', async () => {
    vi.stubGlobal('WebGL2RenderingContext', {});
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: 8 });
    const renderLive = vi.fn(() => <canvas />);
    render(<HologramBackdrop renderLive={renderLive} />);

    await vi.waitFor(() => {
      expect(renderLive).toHaveBeenCalledWith({ quality: 'high', paused: false });
    });
  });

  it('keeps only the static sky, hidden from screen readers, with reduced motion', () => {
    const renderLive = vi.fn(() => <canvas />);
    const { container } = render(<HologramBackdrop renderLive={renderLive} />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(renderLive).not.toHaveBeenCalled();
  });
});
