export type BootSystem = {
  key: string;
  label: string;
};

export type BootSequenceProps = {
  title: string;
  systems: BootSystem[];
  onlineLabel: string;
  skipLabel: string;
};
