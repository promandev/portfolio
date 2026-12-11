import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Ver proyectos' },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { tone: 'primary' } };

export const Secondary: Story = { args: { tone: 'secondary', children: 'Hoja de servicio' } };

export const Disabled: Story = { args: { tone: 'primary', disabled: true } };
