import {
  onAuthStateChanged as fbOnAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from "@react-native-firebase/auth";
import { doc, setDoc } from "@react-native-firebase/firestore";
import { auth, db } from "./config";
import type { UserDoc } from "../types";

export function onAuthStateChanged(callback: (user: User | null) => void) {
  return fbOnAuthStateChanged(auth, callback);
}

export async function signUp(email: string, password: string, displayName: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });

  const userDoc: UserDoc = {
    uid: credential.user.uid,
    email: credential.user.email,
    displayName,
    coupleId: null,
    pushToken: null,
    createdAt: Date.now(),
  };
  await setDoc(doc(db, "users", credential.user.uid), userDoc);

  return credential.user;
}

export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function signOut() {
  await fbSignOut(auth);
}

export function currentUid(): string | null {
  return auth.currentUser?.uid ?? null;
}
