import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { sections } from '../../stories/navigation';
import { createJourney } from '../../utils/journey';
import { TrenchScope } from './TrenchScope';
import type { TrenchScopeProps } from './TrenchScope.types';

type StoryArgs = Omit<TrenchScopeProps, 'journey'> & { progress: number };

const Driven = ({ progress, ...args }: StoryArgs) => {
  const [journey] = useState(createJourney);

  useEffect(() => {
    journey.setProgress(progress);
    journey.setStage(Math.min(3, Math.floor(progress * 4)));
    journey.setLocked(progress > 0.95);
  }, [journey, progress]);

  return (
    <div className="h-[200svh] bg-void">
      <main id="story-top" tabIndex={-1} className="h-svh" />
      <TrenchScope journey={journey} {...args} />
    </div>
  );
};

const meta = {
  title: 'Organisms/TrenchScope',
  component: Driven,
  args: {
    progress: 0.42,
    stages: [
      sections[1]?.label ?? '',
      sections[0]?.label ?? '',
      sections[2]?.label ?? '',
      sections[3]?.label ?? '',
    ],
    stageLabel: 'Tramo',
    rangeLabel: 'Dist',
    lockedLabel: 'Objetivo fijado',
    backToTopLabel: 'Volver arriba',
    topTarget: 'story-top',
  },
  argTypes: { progress: { control: { type: 'range', min: 0, max: 1, step: 0.01 } } },
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 420 },
      description: {
        component:
          'The instrument in the corner of the home page. From laptops up, a scope shows the trench ahead with the stretch of wall the visitor is in lit red, the stretch and the range left to the target; on every screen it holds the button back to the top. It comes in once the first view is scrolled past, and the scope lights up only while the page scrolls (scroll the canvas to see it). The scope is decoration, hidden from assistive technology; the button is a real one and moves the focus to the top.',
      },
    },
  },
} satisfies Meta<typeof Driven>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InFlight: Story = {};

export const Locked: Story = { args: { progress: 1 } };
