import { skipLinkStyles } from './SkipLinkStyles';
import type { SkipLinkProps } from './SkipLinkTypes';

export const SkipLink = ({ className, href = '#content', children, ...props }: SkipLinkProps) => (
  <a href={href} className={skipLinkStyles({ className })} {...props}>
    {children}
  </a>
);
