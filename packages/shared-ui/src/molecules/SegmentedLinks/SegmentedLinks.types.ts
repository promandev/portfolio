export type SegmentedLinkItem = {
  key: string;
  text: string;
  name: string;
  href: string;
  lang: string;
  current: boolean;
};

export type SegmentedLinksProps = {
  label: string;
  items: SegmentedLinkItem[];
  className?: string;
};
