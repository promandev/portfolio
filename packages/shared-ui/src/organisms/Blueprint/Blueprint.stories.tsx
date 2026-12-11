import type { Meta, StoryObj } from '@storybook/react-vite';
import { sector } from '../../stories/profile';
import { Blueprint } from './Blueprint';

const meta = {
  title: 'Organisms/Blueprint',
  component: Blueprint,
  args: {
    titleId: 'blueprint-title',
    title: sector.client,
    subtitle: `${sector.role} · ${sector.years}`,
    code: 'SYS.VER.2.6 // SEC-01',
    missionLabel: 'Misión',
    mission: [{ key: sector.client, content: sector.brief }],
    layersLabel: 'Capas del sistema',
    layers: [{ name: 'Interfaz', technologies: [sector.technology] }],
  },
} satisfies Meta<typeof Blueprint>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutLayers: Story = { args: { layers: [] } };
