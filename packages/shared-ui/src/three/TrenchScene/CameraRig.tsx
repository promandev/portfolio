import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { MathUtils, type PerspectiveCamera } from 'three';
import type { Journey } from '../../utils/journey';
import type { FlightState } from './utils/flight';
import { cameraPose, flight as course, viewLift } from './utils/path';
import { trench } from './utils/trench';

type CameraRigProps = {
  journey: Journey;
  flightRef: RefObject<FlightState>;
  paused: boolean;
  brisk: boolean;
};

// How quickly the camera catches up with the scroll: low enough to glide on after a flick of the
// wheel, high enough to stop soon after the page does. A slow renderer cannot afford a long
// glide, so there the camera arrives in fewer, longer steps and the page is still again sooner.
const pace = {
  smooth: { catchUp: 3.2, longestStep: 0.1 },
  brisk: { catchUp: 8, longestStep: 0.25 },
};

// Flies the camera to where the scroll says it should be. Speed opens the field of view and adds
// a tremor; a hit adds a shake that dies away, and a bolt about to pass makes it sidestep and bank
// a little. The scene only draws while something moves: a page at rest asks for no frames at all.
export const CameraRig = ({ journey, flightRef, paused, brisk }: CameraRigProps) => {
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const frameloop = useThree((state) => state.frameloop);
  const smooth = useRef(journey.getProgress());
  const sway = useRef(0);

  useEffect(() => journey.subscribe(invalidate), [journey, invalidate]);
  // The first frame, and the one after a pause, are asked for here: a scene that waits for its
  // shaders or for the tab does not draw until the loop is on again.
  useEffect(() => {
    if (!paused && frameloop === 'demand') invalidate();
  }, [paused, frameloop, invalidate]);

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera;
    const flight = flightRef.current;
    const { catchUp, longestStep } = brisk ? pace.brisk : pace.smooth;
    const step = Math.min(delta, longestStep);
    const goal = journey.getProgress();
    const before = smooth.current;
    const next = MathUtils.damp(before, goal, catchUp, step);
    smooth.current = Math.abs(goal - next) * trench.run < 0.01 ? goal : next;

    const moved = (Math.abs(smooth.current - before) * trench.run) / Math.max(step, 1 / 240);
    flight.speed = MathUtils.damp(flight.speed, moved, 10, step);
    if (flight.speed < 0.2 && smooth.current === goal) flight.speed = 0;
    flight.distance = smooth.current * trench.run;
    flight.shake = Math.max(0, flight.shake - step * 1.3);
    flight.dodge = Math.abs(flight.dodge) < 0.002 ? 0 : MathUtils.damp(flight.dodge, 0, 2.6, step);
    const swerve = MathUtils.damp(sway.current, flight.dodge, 7, step);
    sway.current = flight.dodge === 0 && Math.abs(swerve) < 0.002 ? 0 : swerve;

    const pose = cameraPose(smooth.current);
    const time = state.clock.elapsedTime;
    const tremor = Math.min(0.05, flight.speed * 0.0004) + flight.shake ** 2 * 0.35;
    const jolt = (rate: number, phase: number) => Math.sin(time * rate + phase) * tremor;

    camera.position.set(
      pose.position[0] + sway.current + jolt(41, 0) + jolt(23, 1.7),
      pose.position[1] + jolt(37, 2.1) + jolt(19, 0.4),
      pose.position[2],
    );
    const roll = pose.roll - sway.current * 0.25 + jolt(29, 0.9) * 0.6;
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(pose.lookAt[0] + sway.current * 0.5, pose.lookAt[1], pose.lookAt[2]);

    const fov = course.fov + Math.min(course.rush, flight.speed * 0.11);
    flight.fov = fov;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    const lift = viewLift(smooth.current, journey.getHorizon());
    if (lift > 0) {
      camera.setViewOffset(size.width, size.height, 0, lift * size.height, size.width, size.height);
    } else if (camera.view) {
      camera.clearViewOffset();
    }

    const moving = smooth.current !== goal || flight.speed > 0;
    if (moving || flight.shake > 0 || sway.current !== 0) state.invalidate();
  });

  return null;
};
