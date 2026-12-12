import type { Meta, StoryObj } from '@storybook/react-vite';
import { sections } from '../../stories/navigation';
import { TrenchInterlude } from './TrenchInterlude';

const meta = {
  title: 'Organisms/TrenchInterlude',
  component: TrenchInterlude,
  args: { stage: 2, stages: 4, stageLabel: 'Tramo', name: sections[0]?.label ?? '' },
  decorators: [
    (Story) => (
      <div className="min-h-[120svh] bg-void px-8 pt-8">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Open space between two sections of the home page where the trench fills the screen. The name of the section ahead holds near the top while it scrolls past. Decoration only: hidden from assistive technology, and not shown on phones, which never draw the trench.',
      },
    },
  },
} satisfies Meta<typeof TrenchInterlude>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ahead: Story = {};

export const OpenSky: Story = { args: { stage: 4, name: undefined } };
