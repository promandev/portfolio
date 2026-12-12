import type { Journey } from '../../utils/journey';
import type { LiveRenderState } from '../../utils/liveScene';

export type TrenchSceneProps = LiveRenderState & {
  journey: Journey;
};
