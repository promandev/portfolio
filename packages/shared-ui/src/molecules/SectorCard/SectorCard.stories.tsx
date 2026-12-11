import type { Meta, StoryObj } from '@storybook/react-vite';
import { sector } from '../../stories/profile';
import { SectorCard } from './SectorCard';

const meta = {
  title: 'Molecules/SectorCard',
  component: SectorCard,
  args: {
    href: '#colliers',
    name: sector.client,
    detail: sector.role,
    period: sector.years,
    number: '01',
  },
} satisfies Meta<typeof SectorCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Idle: Story = {};

export const Lit: Story = { args: { lit: true } };

export const Compact: Story = { args: { compact: true } };
