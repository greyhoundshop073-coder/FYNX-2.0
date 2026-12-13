import { Modal } from 'react-native';
import { ScreenState } from './ScreenState';
import { Screen } from '../shell/Screen';

export interface AssistantOverlayProps {
  readonly visible: boolean;
  readonly onClose: () => void;
}

/**
 * The Assistant is a global overlay, not a sixth tab or a duplicate route.
 * Until the approved provider and privacy controls are configured, it shows a
 * clear gate and never accepts or transmits a prompt.
 */
export function AssistantOverlay({ visible, onClose }: AssistantOverlayProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <Screen title="FYNX AI Assistant" subtitle="AI assistance is being prepared." onBack={onClose} backLabel="Home">
        <ScreenState
          kind="gated"
          title="Assistant is not connected yet"
          description="The approved AI service and its safety and privacy controls are not configured in this build. No prompts are sent and no private account data is accessed."
        />
      </Screen>
    </Modal>
  );
}
