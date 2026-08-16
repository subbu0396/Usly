import { View, Text, Pressable, StyleSheet } from "react-native";
import { NUDGE_COPY, type NudgeType } from "../types";
import { sendNudge } from "../firebase/nudges";

export default function AlertScreen({
  type,
  uid,
  coupleId,
  partnerUid,
  onDismiss,
}: {
  type: NudgeType;
  uid: string;
  coupleId: string;
  partnerUid: string;
  onDismiss: () => void;
}) {
  const copy = NUDGE_COPY[type];

  const sendBack = async () => {
    await sendNudge({ coupleId, fromUid: uid, toUid: partnerUid, type });
    onDismiss();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{copy.emoji}</Text>
      <Text style={styles.message}>{copy.message}</Text>

      <Pressable style={styles.sendBackButton} onPress={sendBack}>
        <Text style={styles.sendBackText}>Send one back {copy.emoji}</Text>
      </Pressable>

      <Pressable style={styles.dismissButton} onPress={onDismiss}>
        <Text style={styles.dismissText}>Dismiss</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#E8547B", padding: 24 },
  emoji: { fontSize: 120, marginBottom: 24 },
  message: { fontSize: 36, fontWeight: "800", color: "#fff", marginBottom: 48 },
  sendBackButton: { backgroundColor: "#fff", borderRadius: 16, paddingVertical: 18, paddingHorizontal: 32, marginBottom: 16 },
  sendBackText: { color: "#E8547B", fontSize: 18, fontWeight: "700" },
  dismissButton: { paddingVertical: 12 },
  dismissText: { color: "#fff", fontSize: 16, opacity: 0.85 },
});
