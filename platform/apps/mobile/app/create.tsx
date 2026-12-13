import { useRouter } from 'expo-router';
import { CreateSheet } from '../src/components/CreateSheet';
import { paths } from '../src/navigation/paths';

export default function CreateRoute() {
  const router = useRouter();
  const close = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(paths.home);
  };
  return <CreateSheet onClose={close} />;
}
