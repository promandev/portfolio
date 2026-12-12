import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { sections } from '../../stories/navigation';
import { createJourney } from '../../utils/journey';
import { TargetingHud } from './TargetingHud';
import type { TargetingHudProps } from './TargetingHud.types';

type StoryArgs = Omit<TargetingHudProps, 'journey'> & { progress: number };

const Driven = ({ progress, ...args }: StoryArgs) => {
  const [journey] = useState(createJourney);

  useEffect(() => {
    journey.setProgress(progress);
    journey.setStage(Math.min(3, Math.floor(progress * 4)));
    journey.setLocked(progress > 0.95);
  }, [journey, progress]);

  return (
    <div className="h-svh bg-void">
      <TargetingHud journey={journey} {...args} />
    </div>
  );
};

const meta = {
  title: 'Organisms/TargetingHud',
  component: Driven,
  args: {
    progress: 0.4,
    stages: [
      sections[1]?.label ?? '',
      sections[0]?.label ?? '',
      sections[2]?.label ?? '',
      sections[3]?.label ?? '',
    ],
    stageLabel: 'Tramo',
    advanceLabel: 'Avance',
    lockedLabel: 'Objetivo fijado',
  },
  argTypes: { progress: { control: { type: 'range', min: 0, max: 1, step: 0.01 } } },
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 360 },
      description: {
        component:
          'Frame of the sight: corner brackets, side guides, the stretch and the advance, and the lock mark at the end. It is decoration: hidden from assistive technology, with nothing to focus or click. On a phone only the corners show.',
      },
    },
  },
} satisfies Meta<typeof Driven>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Advancing: Story = {};

export const Locked: Story = { args: { progress: 1 } };
