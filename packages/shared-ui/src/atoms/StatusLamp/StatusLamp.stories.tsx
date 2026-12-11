import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusLamp } from './StatusLamp';

const meta = {
  title: 'Atoms/StatusLamp',
  component: StatusLamp,
  args: { tone: 'now' },
  argTypes: { tone: { control: 'inline-radio', options: ['now', 'open', 'idle'] } },
} satisfies Meta<typeof StatusLamp>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Now: Story = {};

export const Open: Story = { args: { tone: 'open' } };

export const Idle: Story = { args: { tone: 'idle' } };
