import type { Meta, StoryObj } from '@storybook/react-vite';
import { identity } from '../../stories/profile';
import { Text } from '../Text';
import { VisuallyHidden } from './VisuallyHidden';

const meta = {
  title: 'Atoms/VisuallyHidden',
  component: VisuallyHidden,
  args: { children: identity.name },
} satisfies Meta<typeof VisuallyHidden>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ScreenReaderOnly: Story = {
  render: (args) => (
    <Text>
      {identity.role}
      <VisuallyHidden {...args} />
    </Text>
  ),
};
