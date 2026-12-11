import type { Meta, StoryObj } from '@storybook/react-vite';
import { identity, sector } from '../../stories/profile';
import { Talkback } from './Talkback';

const meta = {
  title: 'Molecules/Talkback',
  component: Talkback,
  args: {
    items: [
      { label: 'Ahora', value: sector.client },
      { label: 'Experiencia', value: identity.stack },
    ],
  },
} satisfies Meta<typeof Talkback>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
