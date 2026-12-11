import type { Meta, StoryObj } from '@storybook/react-vite';
import { sector } from '../../stories/profile';
import { Chip } from './Chip';

const meta = {
  title: 'Atoms/Chip',
  component: Chip,
  args: { children: sector.technology },
  render: (args) => (
    <ul className="flex flex-wrap gap-2">
      <Chip {...args} />
    </ul>
  ),
} satisfies Meta<typeof Chip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
