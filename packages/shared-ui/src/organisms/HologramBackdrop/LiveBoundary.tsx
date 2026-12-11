'use client';

import { Component, type ReactNode } from 'react';

type LiveBoundaryProps = { children: ReactNode };

// A lost chunk or a WebGL failure leaves the static sky in place instead of breaking the page.
export class LiveBoundary extends Component<LiveBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
