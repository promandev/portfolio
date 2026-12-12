import type { ServiceEntryVariants } from './ServiceEntry.styles';

export type ServiceEntryProps = ServiceEntryVariants & {
  company: string;
  jobTitle: string;
  location: string;
  period: string;
  projects: { client: string; role?: string; period: string }[];
  note?: { label: string; text: string };
};
