import type { Meta, StoryObj } from '@storybook/react-vite';
import { languages } from '../../stories/navigation';
import { SegmentedLinks } from './SegmentedLinks';

const meta = {
  title: 'Molecules/SegmentedLinks',
  component: SegmentedLinks,
  args: { label: 'Idioma', items: languages },
} satisfies Meta<typeof SegmentedLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const LanguageRocker: Story = {};
