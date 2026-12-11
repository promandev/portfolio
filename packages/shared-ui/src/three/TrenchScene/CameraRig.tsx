import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils } from 'three';
import type { Journey } from '../../utils/journey';
import { cameraPose, viewLift } from './utils/path';

type CameraRigProps = { journey: Journey; paused: boolean };

// The scene only draws when something moved: the scroll, the camera still catching up, the lock
// or a shot. A page at rest asks for no frames at all.
export const CameraRig = ({ journey, paused }: CameraRigProps) => {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const smooth = useRef(journey.getProgress());

  useEffect(() => journey.subscribe(invalidate), [journey, invalidate]);
  useEffect(() => {
    if (!paused) invalidate();
  }, [paused, invalidate]);

  useFrame((state, delta) => {
    const goal = journey.getProgress();
    const next = MathUtils.damp(smooth.current, goal, 6, Math.min(delta, 0.1));
    smooth.current = Math.abs(goal - next) < 0.0003 ? goal : next;
    if (smooth.current !== goal) state.invalidate();

    const pose = cameraPose(smooth.current);
    camera.position.set(...pose.position);
    camera.up.set(Math.sin(pose.roll), Math.cos(pose.roll), 0);
    camera.lookAt(...pose.lookAt);

    const lift = viewLift(smooth.current, journey.getHorizon());
    if (lift > 0 && 'setViewOffset' in camera) {
      camera.setViewOffset(size.width, size.height, 0, lift * size.height, size.width, size.height);
    } else if ('clearViewOffset' in camera) {
      camera.clearViewOffset();
    }
  });

  return null;
};
