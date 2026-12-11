import type { Meta, StoryObj } from '@storybook/react-vite';
import { identity, sector } from '../../stories/profile';
import { Text } from './Text';

const meta = {
  title: 'Atoms/Text',
  component: Text,
  args: { children: identity.summary },
} satisfies Meta<typeof Text>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Display: Story = { args: { as: 'h1', variant: 'display', children: identity.name } };

export const Role: Story = { args: { variant: 'role', children: identity.role } };

export const Lead: Story = { args: { variant: 'lead' } };

export const Body: Story = { args: { variant: 'body', children: sector.brief } };

export const Metadata: Story = {
  args: { variant: 'meta', children: `${sector.client} · ${sector.years}` },
};
