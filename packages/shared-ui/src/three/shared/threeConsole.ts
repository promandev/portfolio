import { setConsoleFunction } from 'three';

// React Three Fiber, up to its latest release, keeps time with the class that three.js has
// deprecated. That one notice is left out of the console; every other one gets through.
const known = 'THREE.Clock: This module has been deprecated.';

export const quietKnownNotices = () => {
  setConsoleFunction((type, message, ...params) => {
    if (message.startsWith(known)) return;
    console[type](message, ...params);
  });
};
