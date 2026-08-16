import { collection, doc, setDoc } from "@react-native-firebase/firestore";
import { db } from "./config";
import type { NudgeDoc, NudgeType } from "../types";

export async function sendNudge(params: {
  coupleId: string;
  fromUid: string;
  toUid: string;
  type: NudgeType;
}): Promise<void> {
  const ref = doc(collection(db, "nudges"));
  const nudge: NudgeDoc = {
    id: ref.id,
    coupleId: params.coupleId,
    fromUid: params.fromUid,
    toUid: params.toUid,
    type: params.type,
    createdAt: Date.now(),
    delivered: false,
  };
  await setDoc(ref, nudge);
}
