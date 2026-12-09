import React, { useMemo, useState } from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import fixtures from "./assets/phase0-fixtures.json";
import FeedPerformanceLab from "./FeedPerformanceLab";
import { getOwnProfile, ProfileApiError, updateOwnProfile } from "./src/api/profile";
import { publishPost, readPost, resolveNotificationTarget, SocialApiError } from "./src/api/social";
import { readConversationMessages, sendConversationMessage, MessagingApiError } from "./src/api/messaging";

type SessionState = "signed-out" | "active" | "expired" | "revoked";
type Route = "Home" | "Profile:USER-B" | "Post:POST-B1" | "Conversation:CONVO-A" | "Unavailable";
type Message = { id: string; text: string };
type TaskProps = { id: string; title: string; children: React.ReactNode };

const initialMessages: Message[] = fixtures.conversation.initialMessages.map((text, index) => ({
  id: `seed-${index}`,
  text,
}));

function TaskCard({ id, title, children }: TaskProps) {
  return <View style={styles.panel}>
    <Text style={styles.taskId}>{id}</Text>
    <Text style={styles.section}>{title}</Text>
    {children}
  </View>;
}

function Action({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={disabled}
    style={[styles.button, disabled && styles.disabled]}>
    <Text style={styles.buttonText}>{label}</Text>
  </Pressable>;
}

export default function App() {
  const [showFeedPerformanceLab, setShowFeedPerformanceLab] = useState(false);
  const [session, setSession] = useState<SessionState>("signed-out");
  const [notice, setNotice] = useState("Local deterministic mock only. No network or provider is connected.");
  const [routeStack, setRouteStack] = useState<Route[]>(["Home"]);
  const [bio, setBio] = useState(fixtures.users[0].bio);
  const [savedBio, setSavedBio] = useState(fixtures.users[0].bio);
  const [apiBaseUrl, setApiBaseUrl] = useState("");
  const [apiSessionToken, setApiSessionToken] = useState("");
  const [apiProfileUserId, setApiProfileUserId] = useState("");
  const [apiProfileUpdatedAt, setApiProfileUpdatedAt] = useState("");
  const [apiProfileBusy, setApiProfileBusy] = useState(false);
  const [apiProfileStatus, setApiProfileStatus] = useState("Not connected. Configure the isolated POC API and a synthetic session token.");
  const [profileSaveFails, setProfileSaveFails] = useState(false);
  const [mediaState, setMediaState] = useState("not selected");
  const [networkOnline, setNetworkOnline] = useState(true);
  const [postText, setPostText] = useState("A synthetic FYNX post for the Phase 0 task script.");
  const [audience, setAudience] = useState("Followers");
  const [postPublished, setPostPublished] = useState(false);
  const [publishOutcome, setPublishOutcome] = useState("not published");
  const [postApiKey, setPostApiKey] = useState(() => `expo-post-${Date.now()}`);
  const [postApiId, setPostApiId] = useState("");
  const [postApiStatus, setPostApiStatus] = useState("Not published through the backend API.");
  const [socialApiBusy, setSocialApiBusy] = useState(false);
  const [notificationApiStatus, setNotificationApiStatus] = useState("Not resolved through the backend API.");
  const [messageText, setMessageText] = useState("Hello from USER-A");
  const [lastMessageId, setLastMessageId] = useState("message-online-1");
  const [pendingMessage, setPendingMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [messageApiKey, setMessageApiKey] = useState(() => `expo-message-${Date.now()}`);
  const [messageApiId, setMessageApiId] = useState("");
  const [messageApiStatus, setMessageApiStatus] = useState("Not connected to backend messaging.");
  const [messageApiBusy, setMessageApiBusy] = useState(false);
  const [serverMessageCount, setServerMessageCount] = useState(0);
  const [activeIdentity, setActiveIdentity] = useState("USER-A");
  const [productVariant, setProductVariant] = useState("blue");
  const [productChatContext, setProductChatContext] = useState("");
  const [privateAccess, setPrivateAccess] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [task10Note] = useState("Database contention and durable idempotency execute in the PostgreSQL CI integration job.");

  const currentRoute = routeStack[routeStack.length - 1] ?? "Home";
  const textStyle = useMemo(() => ({ fontSize: largeText ? 22 : 15 }), [largeText]);
  const pushRoute = (route: Route) => setRouteStack((previous) => [...previous, route]);
  const goBack = () => setRouteStack((previous) => previous.length > 1 ? previous.slice(0, -1) : previous);

  const addMessage = (id: string, text: string) => {
    setMessages((previous) => previous.some((item) => item.id === id) ? previous : [...previous, { id, text }]);
  };
  const reconnect = () => {
    setNetworkOnline(true);
    if (pendingMessage) {
      addMessage("offline-message-1", pendingMessage);
      setPendingMessage("");
      setNotice("Reconnected. Pending message persisted once.");
    } else {
      setNotice("Connection restored; no pending message to send.");
    }
  };

  const publish = () => {
    if (!postText.trim()) {
      setNotice("Post validation failed: text is required.");
      return;
    }
    if (postPublished) {
      setPublishOutcome("duplicate suppressed");
      setNotice("Duplicate publish suppressed by the same synthetic idempotency key.");
      return;
    }
    setPostPublished(true);
    setPublishOutcome("accepted");
    setNotice("Mock server accepted POST-A1. Audience: " + audience + ".");
  };

  const saveProfile = () => {
    if (activeIdentity !== "USER-A") {
      setNotice("Denied: only USER-A can edit this personal profile.");
      return;
    }
    if (profileSaveFails) {
      setNotice("Mock server failed the save. Draft bio remains available for retry.");
      return;
    }
    setSavedBio(bio);
    setNotice("Profile saved after mock-server acknowledgement.");
  };

  const loadProfileFromApi = async () => {
    setApiProfileBusy(true);
    setApiProfileStatus("Loading the authenticated profile from PostgreSQL...");
    try {
      const profile = await getOwnProfile(apiBaseUrl, apiSessionToken);
      setBio(profile.bio);
      setSavedBio(profile.bio);
      setApiProfileUserId(profile.userId);
      setApiProfileUpdatedAt(profile.updatedAt);
      setApiProfileStatus(`Connected · server profile ${profile.userId} · synthetic POC data`);
      setNotice("TASK-03 profile loaded from the authenticated backend API.");
    } catch (error) {
      const message = error instanceof ProfileApiError
        ? error.message
        : "Profile API request failed. Check the POC server and try again.";
      const requestId = error instanceof ProfileApiError ? error.requestId : undefined;
      setApiProfileStatus(message + (requestId ? ` Request ID: ${requestId}` : ""));
      setNotice("Backend profile load failed; no local success was reported.");
    } finally {
      setApiProfileBusy(false);
    }
  };

  const sendMessageToApi = async () => {
    setMessageApiBusy(true);
    setMessageApiStatus("Sending message through the authenticated backend...");
    try {
      const result = await sendConversationMessage(
        apiBaseUrl,
        apiSessionToken,
        "CONVO-A",
        messageApiKey,
        messageText,
        productChatContext ? "PRODUCT-A" : undefined,
      );
      setMessageApiId(String(result.message.id));
      setMessageApiStatus(result.duplicate
        ? `Duplicate suppressed · server message ${result.message.id}`
        : `Server persisted message ${result.message.id} · sender ${result.message.senderId}`);
      setNotice("TASK-06 message was acknowledged by the backend.");
    } catch (error) {
      const message = error instanceof MessagingApiError
        ? error.message
        : "Message could not be sent to the backend. The local draft remains available.";
      const requestId = error instanceof MessagingApiError ? error.requestId : undefined;
      setMessageApiStatus(message + (requestId ? ` Request ID: ${requestId}` : ""));
      setNotice("TASK-06 backend did not confirm message persistence.");
    } finally {
      setMessageApiBusy(false);
    }
  };

  const loadMessagesFromApi = async () => {
    setMessageApiBusy(true);
    setMessageApiStatus("Loading conversation history from the backend...");
    try {
      const result = await readConversationMessages(apiBaseUrl, apiSessionToken, "CONVO-A");
      setServerMessageCount(result.messages.length);
      setMessages((previous) => {
        const merged = [...previous];
        for (const item of result.messages) {
          const id = `server-${String(item.id)}`;
          if (!merged.some((existing) => existing.id === id)) {
            merged.push({ id, text: item.body });
          }
        }
        return merged;
      });
      setMessageApiStatus(`Loaded ${result.messages.length} server messages for CONVO-A.`);
      setNotice("TASK-06 conversation history was read from the backend.");
    } catch (error) {
      const message = error instanceof MessagingApiError
        ? error.message
        : "Conversation history could not be loaded.";
      const requestId = error instanceof MessagingApiError ? error.requestId : undefined;
      setMessageApiStatus(message + (requestId ? ` Request ID: ${requestId}` : ""));
      setNotice("TASK-06 backend history request failed.");
    } finally {
      setMessageApiBusy(false);
    }
  };

  const publishPostToApi = async () => {
    setSocialApiBusy(true);
    setPostApiStatus("Publishing through the authenticated backend...");
    try {
      const created = await publishPost(apiBaseUrl, apiSessionToken, postApiKey, postText);
      const confirmed = await readPost(apiBaseUrl, apiSessionToken, created.postId);
      setPostApiId(confirmed.postId);
      setPostApiStatus(`Server-confirmed ${confirmed.status} post · ${confirmed.postId} · ${confirmed.authorId}`);
      setNotice("TASK-05 post was committed and read back from the backend.");
    } catch (error) {
      const message = error instanceof SocialApiError
        ? error.message
        : "Post publication failed. The draft remains available for retry.";
      const requestId = error instanceof SocialApiError ? error.requestId : undefined;
      setPostApiStatus(message + (requestId ? ` Request ID: ${requestId}` : ""));
      setNotice("TASK-05 backend did not confirm publication.");
    } finally {
      setSocialApiBusy(false);
    }
  };

  const resolveNotificationFromApi = async () => {
    setSocialApiBusy(true);
    setNotificationApiStatus("Resolving recipient-scoped notification target...");
    try {
      const result = await resolveNotificationTarget(apiBaseUrl, apiSessionToken, "notification-a-1");
      setNotificationApiStatus(`Server target: ${result.target.type} · ${result.target.id} · ${result.target.route}`);
      if (result.target.type === "conversation") pushRoute("Conversation:CONVO-A");
      else if (result.target.type === "post") pushRoute("Post:POST-B1");
      setNotice("TASK-07 notification target was resolved by the backend.");
    } catch (error) {
      const message = error instanceof SocialApiError
        ? error.message
        : "Notification target could not be resolved.";
      const requestId = error instanceof SocialApiError ? error.requestId : undefined;
      setNotificationApiStatus(message + (requestId ? ` Request ID: ${requestId}` : ""));
      setNotice("TASK-07 backend did not return an accessible notification target.");
    } finally {
      setSocialApiBusy(false);
    }
  };

  const verifyApiSession = async () => {
    setApiProfileBusy(true);
    setApiProfileStatus("Validating the synthetic session with the backend...");
    try {
      const profile = await getOwnProfile(apiBaseUrl, apiSessionToken);
      setSession("active");
      setActiveIdentity(profile.userId.replace(/^user-/, "USER-"));
      setApiProfileUserId(profile.userId);
      setApiProfileUpdatedAt(profile.updatedAt);
      setApiProfileStatus(`Session accepted by backend · ${profile.userId}`);
      setNotice("TASK-01 session validation succeeded against the authenticated backend.");
    } catch (error) {
      const message = error instanceof ProfileApiError
        ? error.message
        : "Backend session validation failed.";
      const requestId = error instanceof ProfileApiError ? error.requestId : undefined;
      setSession("expired");
      setPrivateAccess(false);
      setApiProfileStatus(message + (requestId ? ` Request ID: ${requestId}` : ""));
      setNotice("TASK-01 backend session validation failed; private content remains unavailable.");
    } finally {
      setApiProfileBusy(false);
    }
  };

  const saveProfileToApi = async () => {
    setApiProfileBusy(true);
    setApiProfileStatus("Saving profile through the authenticated API...");
    try {
      const profile = await updateOwnProfile(apiBaseUrl, apiSessionToken, bio);
      setBio(profile.bio);
      setSavedBio(profile.bio);
      setApiProfileUserId(profile.userId);
      setApiProfileUpdatedAt(profile.updatedAt);
      setApiProfileStatus(`Saved and confirmed by server · ${profile.userId} · synthetic POC data`);
      setNotice("TASK-03 profile update committed and confirmed by a fresh server read.");
    } catch (error) {
      const message = error instanceof ProfileApiError
        ? error.message
        : "Profile API save failed. The draft remains available for retry.";
      const requestId = error instanceof ProfileApiError ? error.requestId : undefined;
      setApiProfileStatus(message + (requestId ? ` Request ID: ${requestId}` : ""));
      setNotice("Backend profile save failed; the app did not report a successful save.");
    } finally {
      setApiProfileBusy(false);
    }
  };

  if (showFeedPerformanceLab) return <FeedPerformanceLab onBack={() => setShowFeedPerformanceLab(false)} />;

  return <SafeAreaView style={styles.safe}>
    <StatusBar style="auto" />
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>FYNX 2.0 · DEC-025</Text>
      <Text style={styles.heading}>Shared Phase 0 task lab</Text>
      <Text style={[styles.body, textStyle]}>Expo candidate · shared contract PUX-P0-04 · local synthetic behavior only</Text>
      <Action label="Open Feed Performance Lab" onPress={() => setShowFeedPerformanceLab(true)} />
      <View style={styles.panel}>
        <Text style={styles.section}>Run context</Text>
        <Text style={textStyle}>Fixture: USER-A / USER-B / SHOP-A / STAFF-A / CONVO-A / PRODUCT-A</Text>
        <Text style={textStyle}>Current route: {currentRoute}</Text>
        <Text style={textStyle}>Navigation depth: {routeStack.length}</Text>
        <Text style={textStyle}>Current session: {session}</Text>
        <View style={styles.actions}>
          <Action label="System Back" onPress={goBack} disabled={routeStack.length === 1} />
          <Action label="Network online" onPress={() => { setNetworkOnline(true); setNotice("Network is online."); }} />
          <Action label="Network offline" onPress={() => { setNetworkOnline(false); setNotice("Network interrupted in the local harness."); }} />
        </View>
        <Text accessibilityLiveRegion="polite" style={[styles.notice, textStyle]}>{notice}</Text>
      </View>

      <TaskCard id="TASK-01" title="Sign in and recover session">
        <Text style={textStyle}>Server session state: {session} · fixture {fixtures.sessions.valid}</Text>
        <View style={styles.actions}>
          <Action label="Simulate local sign-in" onPress={() => { setSession("active"); setNotice("Local session mock activated; this does not authenticate with the backend."); }} />
          <Action label="Validate API session" onPress={verifyApiSession} disabled={apiProfileBusy || !apiBaseUrl.trim() || !apiSessionToken.trim()} />
          <Action label="Simulate expired session" onPress={() => { setSession("expired"); setPrivateAccess(false); setNotice("Local expired-session scenario selected."); }} />
          <Action label="Simulate session revocation" onPress={() => { setSession("revoked"); setPrivateAccess(false); setNotice("Local revoked-session scenario selected."); }} />
          <Action label="Simulate sign-out" onPress={() => { setSession("signed-out"); setPrivateAccess(false); setNotice("Local sign-out scenario selected."); }} />
        </View>
      </TaskCard>

      <TaskCard id="TASK-02" title="Open another profile and return">
        <Text style={textStyle}>Feed marker preserved: item 8 · USER-B public posts only</Text>
        <View style={styles.actions}>
          <Action label="Open USER-B profile" onPress={() => pushRoute("Profile:USER-B")} />
          <Action label="Open USER-B public post" onPress={() => pushRoute("Post:POST-B1")} />
          <Action label="Back to prior route" onPress={goBack} disabled={routeStack.length === 1} />
        </View>
        <Text style={textStyle}>Private post {fixtures.users[1]?.privatePosts?.[0] ?? "private fixture"} is not part of this view.</Text>
      </TaskCard>

      <TaskCard id="TASK-03" title="Edit own profile and recover save">
        <Text style={textStyle}>Local mock fixture · USER-A · saved bio: {savedBio}</Text>
        <TextInput accessibilityLabel="Synthetic profile bio" value={bio} onChangeText={setBio} multiline style={styles.input} />
        <View style={styles.actions}>
          <Action label={profileSaveFails ? "Disable local mock failure" : "Simulate local mock failure"} onPress={() => setProfileSaveFails((value) => !value)} />
          <Action label="Save local mock profile" onPress={saveProfile} />
        </View>
        <Text style={styles.taskId}>LIVE API SLICE · SYNTHETIC POC ONLY</Text>
        <Text style={textStyle}>API address (for example, http://10.0.2.2:3000)</Text>
        <TextInput accessibilityLabel="POC API base URL" value={apiBaseUrl} onChangeText={setApiBaseUrl}
          autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="http://10.0.2.2:3000" style={styles.input} />
        <Text style={textStyle}>Synthetic session token (held in memory only)</Text>
        <TextInput accessibilityLabel="Synthetic POC session token" value={apiSessionToken} onChangeText={setApiSessionToken}
          autoCapitalize="none" autoCorrect={false} secureTextEntry style={styles.input} placeholder="Enter a valid POC demo token" />
        <View style={styles.actions}>
          <Action label="Load profile from API" onPress={loadProfileFromApi} disabled={apiProfileBusy || !apiBaseUrl.trim() || !apiSessionToken.trim()} />
          <Action label="Save profile to API" onPress={saveProfileToApi} disabled={apiProfileBusy || !apiBaseUrl.trim() || !apiSessionToken.trim()} />
        </View>
        <Text accessibilityLiveRegion="polite" style={[styles.notice, textStyle]}>{apiProfileStatus}</Text>
        {apiProfileUserId ? <Text style={textStyle}>Server owner: {apiProfileUserId} · updated: {apiProfileUpdatedAt}</Text> : null}
      </TaskCard>

      <TaskCard id="TASK-04" title="Select media, preview and recover upload">
        <Text style={textStyle}>Valid fixture: MEDIA-A · 420 KB JPEG · {mediaState}</Text>
        <View style={styles.actions}>
          <Action label="Select MEDIA-A" onPress={() => { setMediaState("preview ready"); setNotice("Valid synthetic image selected."); }} />
          <Action label="Select invalid file" onPress={() => { setMediaState("rejected"); setNotice("Invalid/oversized media rejected before upload."); }} />
          <Action label="Start upload" onPress={() => {
            if (mediaState !== "preview ready") { setNotice("Select valid preview media before upload."); return; }
            if (networkOnline) { setMediaState("uploaded"); setNotice("Mock upload completed."); }
            else { setMediaState("interrupted"); setNotice("Upload interrupted; draft retained."); }
          }} />
          <Action label="Remove media" onPress={() => setMediaState("not selected")} />
          <Action label="Retry upload" onPress={() => { if (mediaState === "interrupted" && networkOnline) setMediaState("uploaded"); setNotice(networkOnline ? "Upload retry completed without a duplicate attachment." : "Still offline; retry unavailable."); }} />
        </View>
      </TaskCard>

      <TaskCard id="TASK-05" title="Create and publish a social post">
        <TextInput accessibilityLabel="Post text" value={postText} onChangeText={setPostText} multiline style={styles.input} />
        <View style={styles.actions}>
          <Action label="Audience: Followers" onPress={() => setAudience("Followers")} />
          <Action label="Audience: Private" onPress={() => setAudience("Private")} />
          <Action label="Publish once" onPress={publish} />
          <Action label="Repeat publish tap" onPress={publish} />
        </View>
        <Text style={textStyle}>Local mock audience: {audience} · local mock status: {postPublished ? "accepted" : "draft"}</Text>
        <Text style={textStyle}>Last local mock outcome: {publishOutcome}</Text>
        <Text style={styles.taskId}>BACKEND API · TEXT-ONLY SYNTHETIC POST</Text>
        <Text style={textStyle}>The current backend contract does not yet apply the local audience selection or upload real media bytes.</Text>
        <View style={styles.actions}>
          <Action label="Publish to backend API" onPress={publishPostToApi} disabled={socialApiBusy || !apiBaseUrl.trim() || !apiSessionToken.trim() || !postText.trim()} />
          <Action label="Replay same idempotency key" onPress={publishPostToApi} disabled={socialApiBusy || !apiBaseUrl.trim() || !apiSessionToken.trim() || !postApiId} />
          <Action label="Start new API publish" onPress={() => { setPostApiKey(`expo-post-${Date.now()}`); setPostApiId(""); setPostApiStatus("Ready for a new backend publish attempt."); }} disabled={socialApiBusy} />
        </View>
        <Text accessibilityLiveRegion="polite" style={[styles.notice, textStyle]}>{postApiStatus}</Text>
      </TaskCard>

      <TaskCard id="TASK-06" title="Message, reconnect and deduplicate">
        <Text style={textStyle}>CONVO-A · {networkOnline ? "connected" : "offline"} · {messages.length} persisted messages</Text>
        <TextInput accessibilityLabel="Synthetic message" value={messageText} onChangeText={setMessageText} style={styles.input} />
        <View style={styles.actions}>
          <Action label="Send local mock message" onPress={() => {
            if (!messageText.trim()) return;
            if (!networkOnline) { setPendingMessage(messageText); setNotice("Message queued locally and shown as pending, not delivered."); }
            else {
              const messageId = `message-${Date.now()}`;
              setLastMessageId(messageId);
              addMessage(messageId, messageText);
              setNotice("Local mock message added; backend delivery is not implied.");
            }
          }} />
          <Action label="Reconnect local mock queue" onPress={reconnect} />
          <Action label="Replay local duplicate event" onPress={() => { addMessage(lastMessageId, messageText); setNotice("Duplicate local mock event replay ignored."); }} />
        </View>
        <Text style={textStyle}>Pending local mock message: {pendingMessage || "none"}</Text>
        <Text style={styles.taskId}>BACKEND API · PERSISTENT TEXT MESSAGING</Text>
        <Text style={textStyle}>The API uses the configured synthetic bearer session. This validates HTTP persistence/idempotency, not WebSocket delivery or live push.</Text>
        <View style={styles.actions}>
          <Action label="Send message to backend" onPress={sendMessageToApi} disabled={messageApiBusy || !apiBaseUrl.trim() || !apiSessionToken.trim() || !messageText.trim()} />
          <Action label="Replay same API message" onPress={sendMessageToApi} disabled={messageApiBusy || !messageApiId} />
          <Action label="Load backend history" onPress={loadMessagesFromApi} disabled={messageApiBusy || !apiBaseUrl.trim() || !apiSessionToken.trim()} />
          <Action label="New API message key" onPress={() => { setMessageApiKey(`expo-message-${Date.now()}`); setMessageApiId(""); setMessageApiStatus("Ready for a new API message."); }} disabled={messageApiBusy} />
        </View>
        <Text accessibilityLiveRegion="polite" style={[styles.notice, textStyle]}>{messageApiStatus}</Text>
        <Text style={textStyle}>Server history loaded: {serverMessageCount}</Text>
      </TaskCard>

      <TaskCard id="TASK-07" title="Open a notification deep link">
        <Text style={textStyle}>Notification {fixtures.notification.id} points to {fixtures.notification.target}.</Text>
        <View style={styles.actions}>
          <Action label="Cold-start deep link" onPress={() => { setRouteStack(["Home", "Post:POST-B1"]); setNotice("Local cold-start link opened target with safe Home parent."); }} />
          <Action label="Warm-start deep link" onPress={() => { pushRoute("Post:POST-B1"); setNotice("Local warm-start link pushed canonical target."); }} />
          <Action label="Open deleted target" onPress={() => { pushRoute("Unavailable"); setNotice("Deleted or inaccessible target shows safe unavailable state."); }} />
          <Action label="Resolve notification with API" onPress={resolveNotificationFromApi} disabled={socialApiBusy || !apiBaseUrl.trim() || !apiSessionToken.trim()} />
        </View>
        <Text accessibilityLiveRegion="polite" style={[styles.notice, textStyle]}>{notificationApiStatus}</Text>
      </TaskCard>

      <TaskCard id="TASK-08" title="Switch personal and business identity">
        <Text style={textStyle}>Acting as: {activeIdentity} · SHOP-A owner USER-A · STAFF-A role {fixtures.shop.staffRole}</Text>
        <View style={styles.actions}>
          <Action label="Act as USER-A" onPress={() => setActiveIdentity("USER-A")} />
          <Action label="Act as SHOP-A owner" onPress={() => setActiveIdentity("SHOP-A")} />
          <Action label="Act as STAFF-A" onPress={() => setActiveIdentity("STAFF-A")} />
          <Action label="Open owner-only settings" onPress={() => setNotice(activeIdentity === "SHOP-A" ? "Owner-only setting allowed in mock server." : "Denied by role check: owner-only setting unavailable to this identity.")} />
        </View>
      </TaskCard>

      <TaskCard id="TASK-09" title="Product detail and contextual seller chat">
        <Text style={textStyle}>PRODUCT-A · seller SHOP-A · selected variant: {productVariant}</Text>
        <View style={styles.actions}>
          <Action label="Select Blue variant" onPress={() => setProductVariant("blue")} />
          <Action label="Select last-unit variant" onPress={() => setProductVariant("last-unit")} />
          <Action label="Ask seller" onPress={() => { setProductChatContext(`PRODUCT-A:${productVariant}`); pushRoute("Conversation:CONVO-A"); }} />
        </View>
        <Text style={textStyle}>Conversation product context: {productChatContext || "not opened"}</Text>
      </TaskCard>

      <TaskCard id="TASK-10" title="Atomic inventory reservation under contention">
        <Text style={textStyle}>{task10Note}</Text>
        <Text style={textStyle}>Shared PostgreSQL integration: 40 concurrent attempts against one unit; one idempotency replay; rollback on unavailable stock.</Text>
      </TaskCard>

      <TaskCard id="TASK-11" title="Permission denial and revoked access">
        <Text style={textStyle}>RESOURCE-A visibility: {privateAccess ? "available" : "revoked / hidden"}</Text>
        <View style={styles.actions}>
          <Action label="Load private resource" onPress={() => setNotice(privateAccess && session === "active" ? "Authorized resource loaded." : "Denied: active session and resource permission required.")} />
          <Action label="Revoke resource access" onPress={() => { setPrivateAccess(false); setNotice("Permission revoked; local private cache cleared."); }} />
          <Action label="Try cached re-entry" onPress={() => setNotice(privateAccess && session === "active" ? "Resource remains accessible." : "Denied: cached content is not shown after revocation.")} />
          <Action label="Try realtime subscription" onPress={() => setNotice(privateAccess && session === "active" ? "Mock subscription allowed." : "Realtime subscription rejected after revocation.")} />
        </View>
      </TaskCard>

      <TaskCard id="TASK-12" title="Large text and accessible responsive controls">
        <Text style={textStyle}>Text scale: {largeText ? "200%" : "default"} · button labels expose accessibility roles.</Text>
        <View style={styles.actions}>
          <Action label={largeText ? "Restore default text" : "Enable 200% text"} onPress={() => setLargeText((value) => !value)} />
          <Action label="Focus-safe composer example" onPress={() => setNotice("Composer controls remain labelled and in scrollable content for keyboard/focus inspection.")} />
        </View>
      </TaskCard>

      <Text style={styles.footer}>This is an experimental task runner, not a complete production FYNX client. Record each manual result and device/OS exactly; untested paths remain unverified.</Text>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f4f6f9" },
  content: { padding: 16, gap: 14 },
  eyebrow: { fontSize: 12, fontWeight: "700", letterSpacing: 1.1, color: "#586477" },
  heading: { fontSize: 26, fontWeight: "800", color: "#182131" },
  body: { color: "#3b4658", lineHeight: 23 },
  panel: { backgroundColor: "#ffffff", padding: 16, borderRadius: 14, gap: 10 },
  taskId: { fontSize: 12, fontWeight: "800", color: "#4c6488", letterSpacing: 1 },
  section: { fontSize: 18, fontWeight: "700", color: "#172033" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  button: { backgroundColor: "#273750", borderRadius: 9, minHeight: 44, paddingHorizontal: 12, justifyContent: "center" },
  disabled: { opacity: 0.4 },
  buttonText: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
  input: { minHeight: 46, maxHeight: 130, borderColor: "#a9b5c5", borderWidth: 1, borderRadius: 8, padding: 10, color: "#1b2534", textAlignVertical: "top" },
  notice: { color: "#243c61", fontWeight: "600" },
  footer: { fontSize: 12, lineHeight: 18, color: "#5c6879", paddingBottom: 20 },
});
