import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { createJourney } from '../../utils/journey';
import { TrenchScene } from './TrenchScene';
import type { TrenchSceneProps } from './TrenchScene.types';

type StoryArgs = Omit<TrenchSceneProps, 'journey'> & { progress: number };

const Driven = ({ progress, ...state }: StoryArgs) => {
  const [journey] = useState(createJourney);

  useEffect(() => {
    journey.setProgress(progress);
    journey.setLocked(progress > 0.95);
  }, [journey, progress]);

  return (
    <div className="h-svh w-full">
      <button
        type="button"
        className="absolute top-3 left-3 z-10 bg-surface px-3 py-2 font-mono text-xs text-ink"
        onClick={() => {
          journey.fire();
        }}
      >
        Disparar
      </button>
      <TrenchScene key={state.quality} journey={journey} {...state} />
    </div>
  );
};

const meta = {
  title: 'Three/TrenchScene',
  component: Driven,
  args: { quality: 'high', paused: false, progress: 0 },
  argTypes: {
    quality: { control: 'inline-radio', options: ['high', 'low'] },
    progress: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 480 },
      description: {
        component:
          'A deep trench of solid, lit hull seen from a camera that flies the progress of the journey, from 0 at the mouth to 1 at the port in the end wall. Moving the progress shows the speed: the view widens, dust streaks past and the emplacements fire. It only draws when something moves, so a page at rest draws nothing. The button fires the decorative shot; change the quality by reloading the story.',
      },
    },
  },
} satisfies Meta<typeof Driven>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Entrance: Story = {};

export const Midway: Story = { args: { progress: 0.5 } };

export const TargetLocked: Story = { args: { progress: 1 } };

export const Light: Story = { args: { quality: 'low', progress: 0.5 } };
