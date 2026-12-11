import type { Meta, StoryObj } from '@storybook/react-vite';
import { Legend } from './Legend';

const meta = {
  title: 'Atoms/Legend',
  component: Legend,
  args: { children: 'Sectores de proyecto' },
} satisfies Meta<typeof Legend>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
