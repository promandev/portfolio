import type { Meta, StoryObj } from '@storybook/react-vite';
import { sections } from '../../stories/navigation';
import { BootSequence } from './BootSequence';
import { BOOT_STORAGE_KEY } from './utils/bootSession';

const meta = {
  title: 'Organisms/BootSequence',
  component: BootSequence,
  args: {
    title: 'Iniciando sistemas',
    onlineLabel: 'En línea',
    skipLabel: 'Saltar',
    systems: sections,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 480 },
      description: {
        component:
          'Full-screen intro that leaves by itself after 1.5 s, once per session. It closes with its button, with Escape and when the focus moves elsewhere, and never shows with reduced motion. Reload the story to replay it.',
      },
    },
  },
  beforeEach: () => {
    sessionStorage.removeItem(BOOT_STORAGE_KEY);
  },
} satisfies Meta<typeof BootSequence>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Sequence: Story = {};
