'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

// False in the HTML the server sends and until React has taken over the page. Controls that only
// work with a script stay disabled until then, so that nothing typed or pressed early is lost or,
// worse, sent by the browser on its own.
export const useHydrated = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
