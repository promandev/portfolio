import type { ServiceEntryVariants } from './ServiceEntryStyles';

export type ServiceEntryProps = ServiceEntryVariants & {
  company: string;
  jobTitle: string;
  location: string;
  period: string;
  projects: { client: string; role?: string; period: string }[];
  note?: { label: string; text: string };
};
