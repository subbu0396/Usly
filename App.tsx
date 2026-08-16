import { useEffect, useState, useCallback } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import type { User } from "@react-native-firebase/auth";

import { onAuthStateChanged } from "./src/firebase/auth";
import { watchUserDoc, getCouple, partnerUidOf } from "./src/firebase/pairing";
import {
  requestNotificationPermission,
  registerPushToken,
  onForegroundMessage,
  setupNotifeeForegroundHandler,
} from "./src/firebase/messaging";
import type { CoupleDoc, NudgeType, UserDoc } from "./src/types";

import AuthScreen from "./src/screens/AuthScreen";
import PairingScreen from "./src/screens/PairingScreen";
import HomeScreen from "./src/screens/HomeScreen";
import AlertScreen from "./src/screens/AlertScreen";

export default function App() {
  const [authUser, setAuthUser] = useState<User | null | undefined>(undefined);
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null);
  const [couple, setCouple] = useState<CoupleDoc | null>(null);
  const [incomingNudge, setIncomingNudge] = useState<NudgeType | null>(null);

  useEffect(() => onAuthStateChanged(setAuthUser), []);

  useEffect(() => {
    if (!authUser) {
      setUserDoc(null);
      return;
    }
    requestNotificationPermission().then((granted) => {
      if (granted) registerPushToken(authUser.uid);
    });
    return watchUserDoc(authUser.uid, setUserDoc);
  }, [authUser]);

  useEffect(() => {
    if (!userDoc?.coupleId) {
      setCouple(null);
      return;
    }
    let cancelled = false;
    getCouple(userDoc.coupleId).then((c) => {
      if (!cancelled) setCouple(c);
    });
    return () => {
      cancelled = true;
    };
  }, [userDoc?.coupleId]);

  const handleIncomingNudge = useCallback((type: NudgeType) => setIncomingNudge(type), []);

  useEffect(() => {
    const unsubForeground = onForegroundMessage(handleIncomingNudge);
    const unsubPress = setupNotifeeForegroundHandler(handleIncomingNudge);
    return () => {
      unsubForeground();
      unsubPress();
    };
  }, [handleIncomingNudge]);

  if (authUser === undefined) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E8547B" />
      </View>
    );
  }

  if (!authUser) {
    return (
      <>
        <StatusBar style="dark" />
        <AuthScreen />
      </>
    );
  }

  const partnerUid = couple ? partnerUidOf(couple, authUser.uid) : null;

  if (incomingNudge && userDoc?.coupleId && partnerUid) {
    return (
      <>
        <StatusBar style="light" />
        <AlertScreen
          type={incomingNudge}
          uid={authUser.uid}
          coupleId={userDoc.coupleId}
          partnerUid={partnerUid}
          onDismiss={() => setIncomingNudge(null)}
        />
      </>
    );
  }

  if (!userDoc?.coupleId) {
    return (
      <>
        <StatusBar style="dark" />
        <PairingScreen uid={authUser.uid} />
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <HomeScreen uid={authUser.uid} coupleId={userDoc.coupleId} partnerUid={partnerUid} />
    </>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FFF0F3" },
});
