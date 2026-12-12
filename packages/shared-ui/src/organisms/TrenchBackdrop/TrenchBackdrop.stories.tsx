import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrenchBackdrop } from './TrenchBackdrop';

const meta = {
  title: 'Organisms/TrenchBackdrop',
  component: TrenchBackdrop,
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 480 },
      description: {
        component:
          'Fixed background behind the page: a static SVG of the trench, with the live scene (see Three/TrenchScene) loaded over it on capable devices without reduced motion. Phones keep the static trench; tablets and modest machines wait for the first interaction. The scene pauses while the tab is hidden.',
      },
    },
  },
  render: (args) => (
    <div className="relative h-svh">
      <TrenchBackdrop {...args} />
    </div>
  ),
} satisfies Meta<typeof TrenchBackdrop>;

export default meta;

type Story = StoryObj<typeof meta>;

export const StaticTrench: Story = {};
