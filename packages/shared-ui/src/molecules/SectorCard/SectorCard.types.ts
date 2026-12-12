import type { ComponentPropsWithoutRef, ElementType } from 'react';
import type { SectorCardVariants } from './SectorCard.styles';

export type SectorCardProps = ComponentPropsWithoutRef<'a'> &
  SectorCardVariants & {
    // The link to render: a plain anchor, or the link of the router with its own props.
    as?: ElementType;
    replace?: boolean;
    scroll?: boolean;
    // Only for the link of a router, which prefetches by default.
    prefetch?: boolean;
    name: string;
    detail?: string;
    period: string;
    number?: string;
  };
