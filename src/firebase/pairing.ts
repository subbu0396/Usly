import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type DocumentSnapshot,
} from "@react-native-firebase/firestore";
import { db } from "./config";
import type { CoupleDoc, UserDoc } from "../types";

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function watchUserDoc(uid: string, callback: (user: UserDoc | null) => void) {
  return onSnapshot(doc(db, "users", uid), (snap: DocumentSnapshot) =>
    callback((snap.data() as UserDoc) ?? null)
  );
}

export async function createInvite(ownerUid: string): Promise<CoupleDoc> {
  const inviteCode = generateInviteCode();
  const ref = doc(collection(db, "couples"));
  const couple: CoupleDoc = {
    id: ref.id,
    inviteCode,
    ownerUid,
    partnerUid: null,
    createdAt: Date.now(),
  };
  await setDoc(ref, couple);
  await updateDoc(doc(db, "users", ownerUid), { coupleId: ref.id });
  return couple;
}

export async function redeemInvite(code: string, partnerUid: string): Promise<CoupleDoc> {
  const normalized = code.trim().toUpperCase();
  const q = query(
    collection(db, "couples"),
    where("inviteCode", "==", normalized),
    where("partnerUid", "==", null),
    limit(1)
  );
  const snap = await getDocs(q);

  if (snap.empty) {
    throw new Error("Invalid or already-used invite code.");
  }

  const docSnap = snap.docs[0];
  const couple = docSnap.data() as CoupleDoc;

  if (couple.ownerUid === partnerUid) {
    throw new Error("You can't redeem your own invite code.");
  }

  await updateDoc(docSnap.ref, { partnerUid });
  await updateDoc(doc(db, "users", partnerUid), { coupleId: couple.id });

  return { ...couple, partnerUid };
}

export async function getCouple(coupleId: string): Promise<CoupleDoc | null> {
  const snap = await getDoc(doc(db, "couples", coupleId));
  return (snap.data() as CoupleDoc) ?? null;
}

export function partnerUidOf(couple: CoupleDoc, myUid: string): string | null {
  if (couple.ownerUid === myUid) return couple.partnerUid;
  if (couple.partnerUid === myUid) return couple.ownerUid;
  return null;
}
