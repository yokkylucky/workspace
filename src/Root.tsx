import {Composition} from 'remotion';
import {Demo} from './Demo';
import {LalaMarche} from './lalamarche/LalaMarche';
import timeline from './lalamarche/timeline.json';
import {StageBooth, STAGE_TOTAL} from './lalamarche/StageBooth';
import {KitchenCar, KC_TOTAL} from './lalamarche/KitchenCar';
import {Gourmet, GM_TOTAL} from './lalamarche/Gourmet';
import {Experience, expTotal} from './lalamarche/Experience';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={120} fps={30} width={1280} height={720} />
    <Composition id="LalaMarcheNarration" component={LalaMarche} defaultProps={{narration: true}}
      durationInFrames={timeline.total} fps={30} width={1080} height={1920} />
    <Composition id="LalaMarcheSilent" component={LalaMarche} defaultProps={{narration: false}}
      durationInFrames={timeline.total} fps={30} width={1080} height={1920} />
    <Composition id="StageBooth" component={StageBooth} durationInFrames={STAGE_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="KitchenCarA" component={KitchenCar} defaultProps={{look: 'A' as const}} durationInFrames={KC_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="KitchenCarB" component={KitchenCar} defaultProps={{look: 'B' as const}} durationInFrames={KC_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="GourmetA" component={Gourmet} defaultProps={{look: 'A' as const}} durationInFrames={GM_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="GourmetB" component={Gourmet} defaultProps={{look: 'B' as const}} durationInFrames={GM_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Experience1A" component={Experience} defaultProps={{look: 'A' as const, part: 1 as const}} durationInFrames={expTotal(1)} fps={30} width={1080} height={1920} />
    <Composition id="Experience1D" component={Experience} defaultProps={{look: 'D' as const, part: 1 as const}} durationInFrames={expTotal(1)} fps={30} width={1080} height={1920} />
    <Composition id="Experience2A" component={Experience} defaultProps={{look: 'A' as const, part: 2 as const}} durationInFrames={expTotal(2)} fps={30} width={1080} height={1920} />
    <Composition id="Experience2D" component={Experience} defaultProps={{look: 'D' as const, part: 2 as const}} durationInFrames={expTotal(2)} fps={30} width={1080} height={1920} />
  </>
);
