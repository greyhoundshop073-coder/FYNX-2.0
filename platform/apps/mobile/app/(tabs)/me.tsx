import { useRouter } from 'expo-router';
import { paths } from '../../src/navigation/paths';
import { MeScreen } from '../../src/screens/MeScreen';

export default function MeRoute() {
  const router = useRouter();
  return <MeScreen onOpenNotificationPreferences={() => router.navigate(paths.notificationPreferences)} />;
}
