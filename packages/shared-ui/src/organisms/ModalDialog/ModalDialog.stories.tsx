import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { sector } from '../../stories/profile';
import { ModalDialog } from './ModalDialog';

const meta = {
  title: 'Organisms/ModalDialog',
  component: ModalDialog,
  args: { 'aria-label': sector.client, children: sector.brief, onDismiss: fn() },
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
} satisfies Meta<typeof ModalDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};
