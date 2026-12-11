import { createJourney } from '@portfolio/shared-ui';

// One journey for the page: the scroll writes it, the scene and the sight read it, and the contact
// button fires it. It carries no three.js, so the button can import it without the scene.
export const journey = createJourney();
