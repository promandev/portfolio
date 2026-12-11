import type { Meta, StoryObj } from '@storybook/react-vite';
import { sections } from '../../stories/navigation';
import { SectionNav } from './SectionNav';

const meta = {
  title: 'Molecules/SectionNav',
  component: SectionNav,
  args: { label: 'Secciones', menuLabel: 'Menú', items: sections },
} satisfies Meta<typeof SectionNav>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Switches: Story = { globals: { viewport: { value: 'desktop' } } };

export const Menu: Story = { globals: { viewport: { value: 'mobile' } } };
