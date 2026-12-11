'use client';

type InlineScriptProps = { html: string };

// The type swap keeps React from warning about script tags it renders but will not run on the client.
export const InlineScript = ({ html }: InlineScriptProps) => (
  <script
    type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
    suppressHydrationWarning
    dangerouslySetInnerHTML={{ __html: html }}
  />
);
