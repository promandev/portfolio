import type { Meta, StoryObj } from '@storybook/react-vite';
import { SoundToggle } from './SoundToggle';
import { setSoundPreference } from './utils/preference';

const meta = {
  title: 'Atoms/SoundToggle',
  component: SoundToggle,
  args: { label: 'Sonido' },
  parameters: {
    docs: {
      description: {
        component:
          'Off by default. Once on, links and buttons get a short synthesized cue on hover (mouse only) and on press. Audio only starts after a click or a key press.',
      },
    },
  },
  beforeEach: () => {
    setSoundPreference(false);
  },
} satisfies Meta<typeof SoundToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rocker: Story = { globals: { viewport: { value: 'desktop' } } };

export const Icon: Story = { globals: { viewport: { value: 'mobile' } } };
