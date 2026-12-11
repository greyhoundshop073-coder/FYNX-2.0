import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';

export function CreateScreen() {
  return (
    <Screen title="Create" subtitle="Create Studio">
      <ScreenState
        kind="empty"
        title="Create Studio is not connected yet"
        description="Capture, edit, draft and publish arrive with the media pipeline. Drafts are not stored until that pipeline exists, so nothing is saved locally in the meantime."
      />
      <Card
        title="Publishing"
        description="A post, product listing or Status will be composed here. Publishing requires the media and moderation contracts."
        badge="PENDING"
      />
    </Screen>
  );
}
