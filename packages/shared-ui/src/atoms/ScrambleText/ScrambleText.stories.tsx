import type { Meta, StoryObj } from '@storybook/react-vite';
import { identity } from '../../stories/profile';
import { textStyles } from '../Text';
import { ScrambleText } from './ScrambleText';

const meta = {
  title: 'Atoms/ScrambleText',
  component: ScrambleText,
  args: { text: identity.role, duration: 600, playOnView: true, playOnInteraction: true },
  argTypes: { duration: { control: { type: 'range', min: 200, max: 2000, step: 100 } } },
  parameters: {
    docs: {
      description: {
        component:
          'Decodes the text when it scrolls into view and on hover or focus of the closest link or button. Screen readers always get the real text, and nothing animates with reduced motion.',
      },
    },
  },
} satisfies Meta<typeof ScrambleText>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnView: Story = {
  render: (args) => (
    <p className={textStyles({ variant: 'role' })}>
      <ScrambleText {...args} />
    </p>
  ),
};

export const OnLink: Story = {
  args: { playOnView: false },
  render: (args) => (
    <a href="#projects" className={textStyles({ variant: 'role' })}>
      <ScrambleText {...args} />
    </a>
  ),
};
