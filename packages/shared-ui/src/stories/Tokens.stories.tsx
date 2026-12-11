import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from '../atoms/Text';
import { identity } from './profile';

const colors = [
  'void',
  'surface',
  'surface-raised',
  'surface-lit',
  'line',
  'line-strong',
  'ink',
  'ink-soft',
  'ink-meta',
  'cyan',
  'amber',
  'amber-ink',
];

const Palette = () => (
  <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-4">
    {colors.map((color) => (
      <li key={color} className="flex flex-col gap-2 border border-line p-2">
        <span className="h-16" style={{ backgroundColor: `var(--color-${color})` }} />
        <Text variant="meta" as="span">
          {color}
        </Text>
      </li>
    ))}
  </ul>
);

const TypeRamp = () => (
  <div className="flex flex-col gap-4">
    <Text variant="display">{identity.name}</Text>
    <Text variant="role">{identity.role}</Text>
    <Text variant="stack">{identity.stack}</Text>
    <Text variant="lead">{identity.summary}</Text>
    <Text variant="meta">{identity.location}</Text>
  </div>
);

const meta = { title: 'Foundations/Tokens' } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Colors: Story = { render: () => <Palette /> };

export const Typography: Story = { render: () => <TypeRamp /> };
