export type NudgeType = "miss_you" | "love_you";

export interface UserDoc {
  uid: string;
  email: string | null;
  displayName: string | null;
  coupleId: string | null;
  pushToken: string | null;
  createdAt: number;
}

export interface CoupleDoc {
  id: string;
  inviteCode: string;
  ownerUid: string;
  partnerUid: string | null;
  createdAt: number;
}

export interface NudgeDoc {
  id: string;
  coupleId: string;
  fromUid: string;
  toUid: string;
  type: NudgeType;
  createdAt: number;
  delivered: boolean;
}

export const NUDGE_COPY: Record<NudgeType, { emoji: string; label: string; message: string }> = {
  miss_you: { emoji: "🥺", label: "Miss You", message: "I miss you" },
  love_you: { emoji: "❤️", label: "Love You", message: "I love you" },
};

export type RootStackParamList = {
  AuthGate: undefined;
  Pairing: undefined;
  Home: undefined;
  Alert: { type: NudgeType; fromUid: string };
};
