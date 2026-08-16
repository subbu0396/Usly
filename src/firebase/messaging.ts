import { Platform } from "react-native";
import {
  getToken,
  onMessage,
  onTokenRefresh,
  requestPermission,
  setBackgroundMessageHandler,
  AuthorizationStatus,
  type RemoteMessage,
} from "@react-native-firebase/messaging";
import { doc, updateDoc } from "@react-native-firebase/firestore";
import notifee, {
  AndroidCategory,
  AndroidImportance,
  AndroidVisibility,
  EventType,
} from "@notifee/react-native";
import { db, messaging } from "./config";
import { NUDGE_COPY, type NudgeType } from "../types";

const FULL_SCREEN_CHANNEL_ID = "nudges-full-screen";

export async function requestNotificationPermission(): Promise<boolean> {
  const status = await requestPermission(messaging, {
    sound: true,
    alert: true,
    badge: true,
    provisional: false,
  });
  const granted =
    status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;

  await notifee.requestPermission();

  if (Platform.OS === "android") {
    await notifee.createChannel({
      id: FULL_SCREEN_CHANNEL_ID,
      name: "Partner nudges",
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      sound: "default",
    });
  }

  return granted;
}

export async function registerPushToken(uid: string): Promise<void> {
  const token = await getToken(messaging);
  await updateDoc(doc(db, "users", uid), { pushToken: token });

  onTokenRefresh(messaging, async (newToken: string) => {
    await updateDoc(doc(db, "users", uid), { pushToken: newToken });
  });
}

/** Renders the full-screen, call-style alert on Android; foreground handling on iOS. */
export async function showFullScreenNudge(type: NudgeType) {
  const copy = NUDGE_COPY[type];

  if (Platform.OS === "android") {
    await notifee.displayNotification({
      title: `${copy.emoji} ${copy.label}`,
      body: copy.message,
      data: { type },
      android: {
        channelId: FULL_SCREEN_CHANNEL_ID,
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        category: AndroidCategory.CALL,
        fullScreenAction: { id: "default" },
        pressAction: { id: "default" },
      },
    });
  } else {
    await notifee.displayNotification({
      title: `${copy.emoji} ${copy.label}`,
      body: copy.message,
      data: { type },
      ios: {
        interruptionLevel: "timeSensitive",
        sound: "default",
      },
    });
  }
}

export function setupNotifeeForegroundHandler(onOpen: (type: NudgeType) => void) {
  return notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS || type === EventType.DELIVERED) {
      const nudgeType = detail.notification?.data?.type as NudgeType | undefined;
      if (nudgeType) onOpen(nudgeType);
    }
  });
}

export async function setupNotifeeBackgroundHandler(onOpen: (type: NudgeType) => void) {
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const nudgeType = detail.notification?.data?.type as NudgeType | undefined;
      if (nudgeType) onOpen(nudgeType);
    }
  });
}

/** Wire this in index.ts so a data-only FCM message renders the full-screen alert, including from a killed state. */
export function setupBackgroundMessageHandler() {
  setBackgroundMessageHandler(messaging, async (remoteMessage: RemoteMessage) => {
    const type = remoteMessage.data?.type as NudgeType | undefined;
    if (type) await showFullScreenNudge(type);
  });
}

export function onForegroundMessage(onMessageReceived: (type: NudgeType) => void) {
  return onMessage(messaging, async (remoteMessage: RemoteMessage) => {
    const type = remoteMessage.data?.type as NudgeType | undefined;
    if (type) {
      await showFullScreenNudge(type);
      onMessageReceived(type);
    }
  });
}
