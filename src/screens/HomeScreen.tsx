import { useState } from "react";
import { View, Text, Pressable, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { sendNudge } from "../firebase/nudges";
import { signOut } from "../firebase/auth";
import { NUDGE_COPY, type NudgeType } from "../types";

export default function HomeScreen({
  uid,
  coupleId,
  partnerUid,
}: {
  uid: string;
  coupleId: string;
  partnerUid: string | null;
}) {
  const [sending, setSending] = useState<NudgeType | null>(null);

  const handleNudge = async (type: NudgeType) => {
    if (!partnerUid) {
      Alert.alert("Still waiting", "Your partner hasn't joined yet.");
      return;
    }
    setSending(type);
    try {
      await sendNudge({ coupleId, fromUid: uid, toUid: partnerUid, type });
    } catch (err: any) {
      Alert.alert("Couldn't send", err.message ?? String(err));
    } finally {
      setSending(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Send a nudge 💌</Text>
      <Text style={styles.subtitle}>
        {partnerUid ? "Tap to let them know you're thinking of them" : "Waiting for your partner to join…"}
      </Text>

      <View style={styles.row}>
        {(Object.keys(NUDGE_COPY) as NudgeType[]).map((type) => {
          const copy = NUDGE_COPY[type];
          const isBusy = sending === type;
          return (
            <Pressable
              key={type}
              style={styles.emojiButton}
              onPress={() => handleNudge(type)}
              disabled={sending !== null}
            >
              {isBusy ? (
                <ActivityIndicator color="#E8547B" />
              ) : (
                <>
                  <Text style={styles.emoji}>{copy.emoji}</Text>
                  <Text style={styles.emojiLabel}>{copy.label}</Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>

      <Pressable onPress={() => signOut()} style={{ marginTop: 48 }}>
        <Text style={styles.signOut}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "#FFF0F3" },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#7A5560", textAlign: "center", marginBottom: 32 },
  row: { flexDirection: "row", gap: 16 },
  emojiButton: {
    width: 140,
    height: 140,
    borderRadius: 24,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#E8547B",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  emoji: { fontSize: 48 },
  emojiLabel: { marginTop: 8, fontSize: 14, fontWeight: "600", color: "#7A5560" },
  signOut: { color: "#7A5560" },
});
