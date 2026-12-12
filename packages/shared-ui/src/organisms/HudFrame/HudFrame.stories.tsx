import type { Meta, StoryObj } from '@storybook/react-vite';
import { Legend } from '../../atoms/Legend';
import { Text } from '../../atoms/Text';
import { sector } from '../../stories/profile';
import { HudFrame } from './HudFrame';

const meta = {
  title: 'Organisms/HudFrame',
  component: HudFrame,
  args: { tone: 'idle', material: 'steel', code: 'SEC-01', as: 'article' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['idle', 'active'] },
    material: { control: 'inline-radio', options: ['steel', 'glass'] },
    as: { control: 'select', options: ['section', 'article', 'aside', 'div'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Bevelled cockpit plate with an amber hairline and bright corner marks, near black and solid, or in glass to let the backdrop show through. The corner marks and the code are decoration and stay hidden from screen readers.',
      },
    },
  },
  render: (args) => (
    <HudFrame {...args} aria-labelledby="sector-client">
      <div className="flex flex-col gap-3">
        <Legend id="sector-client">{sector.client}</Legend>
        <Text variant="meta">{`${sector.role} · ${sector.years}`}</Text>
        <Text>{sector.brief}</Text>
      </div>
    </HudFrame>
  ),
} satisfies Meta<typeof HudFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Idle: Story = {};

export const Active: Story = { args: { tone: 'active' } };

export const Glass: Story = { args: { material: 'glass' } };
