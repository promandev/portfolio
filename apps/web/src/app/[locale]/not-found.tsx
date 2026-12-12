import { Text } from '@portfolio/shared-ui';
import { getTranslations } from 'next-intl/server';
import { Backdrop } from '@/components/Backdrop';
import { Link } from '@/i18n/navigation';
import { notFoundStyles } from './not-found.styles';

export default async function NotFound() {
  const t = await getTranslations('NotFound');
  const styles = notFoundStyles();

  return (
    <>
      <Backdrop />
      <div className={styles.page()}>
        <Text as="h1" variant="display">
          {t('title')}
        </Text>
        <Link href="/" className={styles.link()}>
          {t('backHome')}
        </Link>
      </div>
    </>
  );
}
