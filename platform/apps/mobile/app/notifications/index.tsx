import { useRouter } from 'expo-router';
import { paths } from '../../src/navigation/paths';
import { NotificationsScreen } from '../../src/screens/NotificationsScreen';

export default function NotificationsRoute() {
  const router = useRouter();
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace(paths.home);
  };
  return <NotificationsScreen onBack={goBack} onOpenAccount={() => router.navigate(paths.me)} />;
}
