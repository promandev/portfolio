import { StatusLamp } from '../../atoms/StatusLamp';
import { serviceEntryStyles } from './ServiceEntry.styles';
import type { ServiceEntryProps } from './ServiceEntry.types';

export const ServiceEntry = ({
  company,
  jobTitle,
  location,
  period,
  current,
  projects,
  note,
}: ServiceEntryProps) => {
  const styles = serviceEntryStyles({ current });

  return (
    <li className={styles.entry()}>
      <StatusLamp tone={current ? 'now' : 'idle'} className={styles.lamp()} />
      <div className={styles.plate()}>
        <div className={styles.head()}>
          <h3 className={styles.company()}>{company}</h3>
          <p className={styles.period()}>{period}</p>
        </div>
        <p className={styles.role()}>
          {jobTitle} <span className={styles.location()}>· {location}</span>
        </p>
        <ul className={styles.projects()}>
          {projects.map((project) => (
            <li key={project.client} className={styles.project()}>
              <span className={styles.client()}>{project.client}</span>
              <span className={styles.projectRole()}>{project.role}</span>
              <span className={styles.projectPeriod()}>{project.period}</span>
            </li>
          ))}
        </ul>
        {note && (
          <div className={styles.note()}>
            <h4 className={styles.noteTitle()}>{note.label}</h4>
            <p className={styles.noteText()}>{note.text}</p>
          </div>
        )}
      </div>
    </li>
  );
};
