import { getApp, getApps, initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

export const MEET_SCOPES = [
  "https://www.googleapis.com/auth/meetings.space.created",
];

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of MEET_SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface MeetSpaceInfo {
  name: string;
  meetingUri: string;
  meetingCode: string;
  accessType?: string;
}

export const initMeetAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
};

export const googleMeetSignIn = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Could not obtain Google Meet access permission.");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getMeetAccessToken = (): string | null => cachedAccessToken;

export const getCurrentMeetUser = (): User | null => auth.currentUser;

export const logoutMeetAuth = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

export async function createMeetSpace(
  accessType?: "OPEN" | "TRUSTED" | "RESTRICTED"
): Promise<MeetSpaceInfo> {
  const token = getMeetAccessToken();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const requestSpace = async (bodyObj: Record<string, unknown>) => {
    return fetch("https://meet.googleapis.com/v2/spaces", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bodyObj),
    });
  };

  let res = await requestSpace(
    accessType ? { config: { accessType } } : {}
  );

  // Some consumer accounts reject explicit accessType values; retry with default settings
  if (res.status === 400 && accessType) {
    res = await requestSpace({});
  }

  if (res.status === 401 || res.status === 403) {
    cachedAccessToken = null;
    throw new Error("AUTH_REQUIRED");
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      errText || `Failed to create Google Meet call (${res.status})`
    );
  }

  const data = (await res.json()) as {
    name?: string;
    meetingUri?: string;
    meetingCode?: string;
    config?: { accessType?: string };
  };

  if (!data.meetingUri) {
    throw new Error("Google Meet did not return a valid meeting link.");
  }

  return {
    name: data.name || "",
    meetingUri: data.meetingUri,
    meetingCode: data.meetingCode || "",
    accessType: data.config?.accessType,
  };
}

export async function endMeetActiveConference(
  spaceName: string
): Promise<void> {
  const token = getMeetAccessToken();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }
  const cleanName = spaceName.replace(/^\/+/, "");
  if (!/^spaces\/[a-zA-Z0-9_-]+$/.test(cleanName)) {
    throw new Error("Invalid meeting space name.");
  }

  const res = await fetch(
    `https://meet.googleapis.com/v2/${cleanName}:endActiveConference`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    }
  );

  if (res.status === 401 || res.status === 403) {
    cachedAccessToken = null;
    throw new Error("AUTH_REQUIRED");
  }

  // 404 / 400 when no conference is currently active is non-fatal
  if (!res.ok && res.status !== 404) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      errText || `Could not end active Meet call (${res.status})`
    );
  }
}

export function safeMeetHref(uri?: string): string | null {
  if (!uri) return null;
  try {
    const u = new URL(uri);
    if (u.protocol !== "https:") return null;
    if (u.hostname !== "meet.google.com") return null;
    return u.href;
  } catch {
    return null;
  }
}
