import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentProps } from 'react';
import { sector } from '../../stories/profile';
import { QueryConsole } from './QueryConsole';

// The console is controlled; the stories keep what it says in their own state.
const Controlled = (props: ComponentProps<typeof QueryConsole>) => {
  const [open, setOpen] = useState(props.open);
  const [entries, setEntries] = useState(props.entries);

  return (
    <QueryConsole
      {...props}
      open={open}
      entries={entries}
      onOpen={() => {
        setOpen(true);
      }}
      onClose={() => {
        setOpen(false);
      }}
      onAsk={(question) => {
        setEntries([...entries, { id: entries.length, question, answer: <p>{sector.brief}</p> }]);
      }}
    />
  );
};

const meta = {
  title: 'Organisms/QueryConsole',
  component: QueryConsole,
  render: (args) => <Controlled {...args} />,
  args: {
    open: true,
    ready: true,
    onOpen: () => undefined,
    onClose: () => undefined,
    onAsk: () => undefined,
    entries: [{ id: 0, question: sector.client, answer: <p>{sector.brief}</p> }],
    commands: [
      { key: 'stack', label: 'Stack' },
      { key: 'projects', label: 'Proyectos' },
    ],
    intro: 'Pregunta por una tecnología, un proyecto o la experiencia.',
    toggleLabel: 'Abrir la terminal de consulta',
    title: 'Terminal de consulta',
    closeLabel: 'Cerrar la terminal',
    logLabel: 'Conversación',
    commandsLabel: 'Consultas rápidas',
    inputLabel: 'Pregunta',
    sendLabel: 'Enviar',
  },
} satisfies Meta<typeof QueryConsole>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Closed: Story = { args: { open: false } };
