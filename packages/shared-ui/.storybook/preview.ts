import '@fontsource/barlow/400.css';
import '@fontsource/barlow/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/rajdhani/600.css';
import '@fontsource/rajdhani/700.css';
import type { Preview } from '@storybook/react-vite';
import { themes } from 'storybook/theming';
import '../src/styles/storybook.css';

const viewport = (name: string, width: number, height: number) => ({
  name,
  styles: { width: `${String(width)}px`, height: `${String(height)}px` },
});

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { theme: themes.dark },
    controls: { expanded: true },
    viewport: {
      options: {
        mobile: viewport('390', 390, 844),
        tablet: viewport('768', 768, 1024),
        laptop: viewport('1024', 1024, 768),
        desktop: viewport('1440', 1440, 900),
      },
    },
  },
};

export default preview;
