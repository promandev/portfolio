// The profile marks emphasis with double asterisks. Built as elements, never as HTML.
export const withEmphasis = (text: string) =>
  text
    .split('**')
    .map((part, index) =>
      index % 2 === 1 ? <strong key={`${String(index)}:${part}`}>{part}</strong> : part,
    );

export const withoutEmphasis = (text: string) => text.replaceAll('**', '');
