import { skipLinkStyles } from './SkipLink.styles';
import type { SkipLinkProps } from './SkipLink.types';

export const SkipLink = ({ className, href = '#content', children, ...props }: SkipLinkProps) => (
  <a href={href} className={skipLinkStyles({ className })} {...props}>
    {children}
  </a>
);
