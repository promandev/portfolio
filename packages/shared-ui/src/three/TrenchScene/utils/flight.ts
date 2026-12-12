// What the camera rig works out each frame and the rest of the scene reads: how far down the
// run the camera is, how fast it is going in world units per second and how hard it is shaking.
// `dodge` goes the other way: the emplacements set it when a bolt is about to pass, and the rig
// sidesteps by that many units (to the right when positive) and lets it die away.
// It lives outside React, like the journey, so no frame ever re-renders a component.
export type FlightState = {
  distance: number;
  speed: number;
  shake: number;
  fov: number;
  dodge: number;
};

export const createFlight = (): FlightState => ({
  distance: 0,
  speed: 0,
  shake: 0,
  fov: 68,
  dodge: 0,
});
