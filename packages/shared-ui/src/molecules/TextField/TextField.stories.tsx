import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextField } from './TextField';

const meta = {
  title: 'Molecules/TextField',
  component: TextField,
  args: { label: 'Nombre', name: 'name', autoComplete: 'name' },
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Multiline: Story = {
  args: { label: 'Mensaje', name: 'message', multiline: true },
};

export const Invalid: Story = { args: { error: 'Rellena este campo.' } };
