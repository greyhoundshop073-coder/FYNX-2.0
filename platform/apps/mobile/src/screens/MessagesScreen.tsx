import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';

export function MessagesScreen() {
  return (
    <Screen title="Messages" subtitle="Direct and group conversations">
      <ScreenState
        kind="empty"
        title="No conversations yet"
        description="Conversations, message requests and delivery states appear here once messaging persistence is connected."
      />
    </Screen>
  );
}
