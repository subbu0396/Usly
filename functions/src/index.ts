import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { onDocumentCreated } from "firebase-functions/v2/firestore";

initializeApp();
const db = getFirestore();
const messaging = getMessaging();

const NUDGE_COPY: Record<string, { emoji: string; label: string; message: string }> = {
  miss_you: { emoji: "🥺", label: "Miss You", message: "I miss you" },
  love_you: { emoji: "❤️", label: "Love You", message: "I love you" },
};

export const onNudgeCreated = onDocumentCreated("nudges/{nudgeId}", async (event) => {
  const snap = event.data;
  if (!snap) return;

  const nudge = snap.data() as {
    toUid: string;
    fromUid: string;
    type: "miss_you" | "love_you";
  };

  const recipientDoc = await db.collection("users").doc(nudge.toUid).get();
  const pushToken = recipientDoc.data()?.pushToken as string | undefined;

  if (!pushToken) {
    console.warn(`No push token for recipient ${nudge.toUid}; skipping delivery.`);
    return;
  }

  const copy = NUDGE_COPY[nudge.type] ?? NUDGE_COPY.miss_you;

  try {
    await messaging.send({
      token: pushToken,
      // Data-only payload: the client's background handler renders the full-screen
      // notification itself via notifee, so we control the full-screen intent on Android.
      data: {
        type: nudge.type,
        fromUid: nudge.fromUid,
      },
      android: {
        priority: "high",
        notification: {
          channelId: "nudges-full-screen",
        },
      },
      apns: {
        headers: {
          "apns-priority": "10",
          "apns-push-type": "alert",
        },
        payload: {
          aps: {
            "interruption-level": "time-sensitive",
            sound: "default",
            alert: {
              title: `${copy.emoji} ${copy.label}`,
              body: copy.message,
            },
          },
        },
      },
    });

    await snap.ref.update({ delivered: true });
  } catch (err) {
    console.error(`Failed to deliver nudge ${event.params.nudgeId}:`, err);
  }
});
