import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, Alert, Share } from "react-native";
import { createInvite, redeemInvite } from "../firebase/pairing";
import { signOut } from "../firebase/auth";

export default function PairingScreen({ uid }: { uid: string }) {
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [enteredCode, setEnteredCode] = useState("");
  const [busy, setBusy] = useState(false);

  const handleGenerate = async () => {
    setBusy(true);
    try {
      const couple = await createInvite(uid);
      setInviteCode(couple.inviteCode);
      await Share.share({ message: `Pair with me on WeSpace 💞 — use invite code: ${couple.inviteCode}` });
    } catch (err: any) {
      Alert.alert("Couldn't create invite", err.message ?? String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRedeem = async () => {
    if (!enteredCode.trim()) return;
    setBusy(true);
    try {
      await redeemInvite(enteredCode, uid);
    } catch (err: any) {
      Alert.alert("Couldn't pair", err.message ?? String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pair with your partner</Text>
      <Text style={styles.subtitle}>Generate a code to share, or enter the one they sent you.</Text>

      {inviteCode ? (
        <View style={styles.codeBox}>
          <Text style={styles.codeLabel}>Your invite code</Text>
          <Text style={styles.code}>{inviteCode}</Text>
          <Text style={styles.waiting}>Waiting for your partner to join…</Text>
        </View>
      ) : (
        <Pressable style={styles.button} onPress={handleGenerate} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Generate invite code</Text>}
        </Pressable>
      )}

      <Text style={styles.or}>— or —</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter partner's code"
        value={enteredCode}
        onChangeText={(t) => setEnteredCode(t.toUpperCase())}
        autoCapitalize="characters"
        maxLength={6}
      />
      <Pressable style={styles.buttonSecondary} onPress={handleRedeem} disabled={busy}>
        <Text style={styles.buttonSecondaryText}>Pair up</Text>
      </Pressable>

      <Pressable onPress={() => signOut()} style={{ marginTop: 32 }}>
        <Text style={styles.signOut}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#FFF0F3" },
  title: { fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: "center", color: "#7A5560", marginBottom: 24 },
  codeBox: { backgroundColor: "#fff", borderRadius: 16, padding: 24, alignItems: "center", marginBottom: 16 },
  codeLabel: { fontSize: 13, color: "#7A5560" },
  code: { fontSize: 36, fontWeight: "800", letterSpacing: 6, color: "#E8547B", marginVertical: 8 },
  waiting: { fontSize: 13, color: "#7A5560" },
  or: { textAlign: "center", color: "#7A5560", marginVertical: 16 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 4,
  },
  button: { backgroundColor: "#E8547B", borderRadius: 12, paddingVertical: 16, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  buttonSecondary: { backgroundColor: "#fff", borderRadius: 12, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: "#E8547B" },
  buttonSecondaryText: { color: "#E8547B", fontSize: 16, fontWeight: "600" },
  signOut: { textAlign: "center", color: "#7A5560" },
});
