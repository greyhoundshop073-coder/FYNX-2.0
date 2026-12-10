import { useRouter } from 'expo-router';
import { paths } from '../src/navigation/paths';
import { Screen } from '../src/shell/Screen';
import { ScreenState } from '../src/components/ScreenState';

/**
 * Unknown or unauthorised deep links land here. Nothing is guessed and no
 * screen is rendered for a link the app does not own.
 */
export default function NotFoundRoute() {
  const router = useRouter();
  return (
    <Screen title="Not found" subtitle="This link does not open a FYNX screen" onBack={() => router.replace(paths.home)} backLabel="Back to Home">
      <ScreenState
        kind="error"
        title="That link is not recognised"
        description="The link may be outdated or private. Go back to Home and continue from the tabs."
      />
    </Screen>
  );
}
