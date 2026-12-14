'use client';

import { Analytics as VercelAnalytics } from '@vercel/analytics/next';

// The panel is only for its owner: it is left out of the visit counts.
const panel = /\/bridge-(access|control)(\/|$)/;

// Counts visits without cookies.
export const Analytics = () => (
  <VercelAnalytics
    beforeSend={(event) => (panel.test(new URL(event.url).pathname) ? null : event)}
  />
);
