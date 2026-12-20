import React from 'react';
import { Composition } from 'remotion';
import { EpisodeComp } from './EpisodeComp';
import { DEFAULT_TIMELINE } from './defaultTimeline';
import type { Timeline } from './schema/timeline.schema';

export function computeTimelineDurationFrames(timeline: Timeline): number {
  const lastBeat = timeline.beats[timeline.beats.length - 1];
  if (!lastBeat) return timeline.fps * 5;
  const totalSec = lastBeat.startSec + lastBeat.durationSec + lastBeat.postPauseSec;
  return Math.max(timeline.fps, Math.ceil(totalSec * timeline.fps));
}

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SliceOfLifeEpisode"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      component={EpisodeComp as React.FC<any>}
      durationInFrames={computeTimelineDurationFrames(DEFAULT_TIMELINE)}
      fps={DEFAULT_TIMELINE.fps}
      width={DEFAULT_TIMELINE.width}
      height={DEFAULT_TIMELINE.height}
      defaultProps={{ timeline: DEFAULT_TIMELINE }}
      calculateMetadata={({ props }) => {
        const tl = (props as { timeline?: Timeline }).timeline ?? DEFAULT_TIMELINE;
        return {
          durationInFrames: computeTimelineDurationFrames(tl),
          fps: tl.fps,
          width: tl.width,
          height: tl.height,
        };
      }}
    />
  );
};
