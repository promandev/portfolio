import type { Meta, StoryObj } from '@storybook/react-vite';
import { HologramBackdrop } from './HologramBackdrop';

const meta = {
  title: 'Organisms/HologramBackdrop',
  component: HologramBackdrop,
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 480 },
      description: {
        component:
          'Fixed background behind the page: a static SVG sky, with a live scene (see Three/HologramCanvas) loaded over it on capable devices without reduced motion. Phones keep the static sky; tablets and modest machines wait for the first interaction. The scene pauses once the first screen is scrolled away or the tab is hidden.',
      },
    },
  },
} satisfies Meta<typeof HologramBackdrop>;

export default meta;

type Story = StoryObj<typeof meta>;

export const StaticSky: Story = {};
