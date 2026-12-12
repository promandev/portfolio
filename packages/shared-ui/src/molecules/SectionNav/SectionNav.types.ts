export type SectionNavItem = {
  key: string;
  label: string;
  href: string;
};

export type SectionNavProps = {
  label: string;
  menuLabel: string;
  items: SectionNavItem[];
  className?: string;
};
