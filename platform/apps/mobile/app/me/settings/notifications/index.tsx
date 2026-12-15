import { useRouter } from 'expo-router';
import { paths } from '../../../../src/navigation/paths';
import { NotificationPreferencesScreen } from '../../../../src/screens/NotificationPreferencesScreen';

export default function NotificationPreferencesRoute() {
  const router = useRouter();
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace(paths.me);
  };
  return <NotificationPreferencesScreen onBack={goBack} />;
}
