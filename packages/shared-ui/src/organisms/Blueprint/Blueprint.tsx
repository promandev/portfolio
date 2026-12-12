import { Chip } from '../../atoms/Chip';
import { Legend } from '../../atoms/Legend';
import { HudFrame } from '../HudFrame';
import { blueprintStyles } from './Blueprint.styles';
import type { BlueprintProps } from './Blueprint.types';

export const Blueprint = ({
  titleId,
  headingLevel: Heading = 'h1',
  title,
  subtitle,
  code,
  actions,
  missionLabel,
  mission,
  layersLabel,
  layers,
  children,
}: BlueprintProps) => {
  const styles = blueprintStyles({ single: layers.length === 0 });
  const section = Heading === 'h1' ? 'h2' : 'h3';

  return (
    <HudFrame as="article" aria-labelledby={titleId} code={code} className={styles.plate()}>
      <div className={styles.head()}>
        <div>
          <Heading id={titleId} className={styles.title()}>
            {title}
          </Heading>
          <p className={styles.subtitle()}>{subtitle}</p>
        </div>
        {actions && <div className={styles.actions()}>{actions}</div>}
      </div>
      <div className={styles.columns()}>
        <section>
          <Legend as={section}>{missionLabel}</Legend>
          <ul className={styles.mission()}>
            {mission.map((entry) => (
              <li key={entry.key} className={styles.entry()}>
                {entry.content}
              </li>
            ))}
          </ul>
        </section>
        {layers.length > 0 && (
          <section>
            <Legend as={section}>{layersLabel}</Legend>
            <ol className={styles.layers()}>
              {layers.map((layer, index) => (
                <li key={layer.name} className={styles.layer()}>
                  <span aria-hidden="true" className={styles.level()}>
                    {index + 1}
                  </span>
                  <div className={styles.content()}>
                    <p className={styles.layerName()}>{layer.name}</p>
                    <ul className={styles.chips()}>
                      {layer.technologies.map((technology) => (
                        <Chip key={technology}>{technology}</Chip>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
      {children}
    </HudFrame>
  );
};
