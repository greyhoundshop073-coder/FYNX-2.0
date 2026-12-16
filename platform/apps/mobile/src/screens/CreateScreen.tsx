import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { SectionHeading } from '../components/DiscoveryFrame';
import { Screen } from '../shell/Screen';

export function CreateScreen() {
  return (
    <Screen title="Create" subtitle="Create Studio">
      <SectionHeading title="Choose a creation mode" />
      <Card
        title="Post"
        description="Prepare a text, photo or video post for your social feed. The composer opens when the media pipeline is ready."
        badge="Not ready"
      />
      <Card
        title="Video"
        description="Capture or select a clip, then edit and publish it. Camera and upload actions are not active in this foundation build."
        badge="Not ready"
      />
      <Card
        title="Story"
        description="Story creation is planned for a later release and will remain unavailable until its approved social workflow ships."
        badge="Later release"
      />
      <SectionHeading title="Drafts" />
      <Card
        title="No drafts yet"
        description="Saved drafts will appear here when the local-first draft store is implemented. Nothing is being stored in this preview."
        badge="Empty"
      />
      <ScreenState
        kind="gated"
        title="Creation tools are paused"
        description="Camera, microphone and photo-library permissions are not requested at this stage. Nothing is uploaded or saved."
      />
    </Screen>
  );
}
