import type { Meta, StoryObj } from '@storybook/react-vite';
import { employer, sector } from '../../stories/profile';
import { ServiceEntry } from './ServiceEntry';

const meta = {
  title: 'Organisms/ServiceEntry',
  component: ServiceEntry,
  args: {
    ...employer,
    current: true,
    projects: [{ client: sector.client, role: sector.role, period: sector.years }],
  },
  render: (args) => (
    <ol>
      <ServiceEntry {...args} />
    </ol>
  ),
} satisfies Meta<typeof ServiceEntry>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Current: Story = {};

export const Past: Story = { args: { current: false } };
