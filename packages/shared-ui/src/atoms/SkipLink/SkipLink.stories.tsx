import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent } from 'storybook/test';
import { SkipLink } from './SkipLink';

const meta = {
  title: 'Atoms/SkipLink',
  component: SkipLink,
  args: { children: 'Saltar al contenido' },
} satisfies Meta<typeof SkipLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Hidden: Story = {};

export const Focused: Story = {
  play: async () => {
    await userEvent.tab();
  },
};
