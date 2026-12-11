import type { Meta, StoryObj } from '@storybook/react-vite';
import { HologramCanvas } from './HologramCanvas';

const meta = {
  title: 'Three/HologramCanvas',
  component: HologramCanvas,
  args: { quality: 'high', paused: false },
  argTypes: { quality: { control: 'inline-radio', options: ['high', 'low'] } },
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 480 },
      description: {
        component:
          'Star field with parallax and a wireframe globe, with bloom and scan lines in high quality. A device that cannot keep 40 frames per second drops to low quality by itself. Change the quality by reloading the story.',
      },
    },
  },
  render: (args) => (
    <div className="h-svh w-full">
      <HologramCanvas key={args.quality} {...args} />
    </div>
  ),
} satisfies Meta<typeof HologramCanvas>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Full: Story = {};

export const Light: Story = { args: { quality: 'low' } };
