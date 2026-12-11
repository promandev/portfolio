import type { Meta, StoryObj } from '@storybook/react-vite';
import { skillGroup } from '../../stories/profile';
import { SubsystemPlate } from './SubsystemPlate';

const meta = {
  title: 'Organisms/SubsystemPlate',
  component: SubsystemPlate,
  args: { titleId: 'subsystem', ...skillGroup },
} satisfies Meta<typeof SubsystemPlate>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
