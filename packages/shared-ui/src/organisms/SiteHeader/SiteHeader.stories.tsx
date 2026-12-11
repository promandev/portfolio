import type { Meta, StoryObj } from '@storybook/react-vite';
import { SectionNav } from '../../molecules/SectionNav';
import { SegmentedLinks } from '../../molecules/SegmentedLinks';
import { languages, sections } from '../../stories/navigation';
import { identity } from '../../stories/profile';
import { SiteHeader } from './SiteHeader';

const meta = {
  title: 'Organisms/SiteHeader',
  component: SiteHeader,
  parameters: { layout: 'fullscreen' },
  args: {
    homeHref: '/es',
    shortName: 'PRL',
    fullName: identity.name,
    navigation: <SectionNav label="Secciones" menuLabel="Menú" items={sections} />,
    tools: <SegmentedLinks label="Idioma" items={languages} />,
  },
} satisfies Meta<typeof SiteHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Desktop: Story = { globals: { viewport: { value: 'desktop' } } };

export const Mobile: Story = { globals: { viewport: { value: 'mobile' } } };
