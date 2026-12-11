import type { Meta, StoryObj } from '@storybook/react-vite';
import { MicroLabel } from './MicroLabel';

const meta = {
  title: 'Atoms/MicroLabel',
  component: MicroLabel,
  args: { children: 'SEC-01' },
} satisfies Meta<typeof MicroLabel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
