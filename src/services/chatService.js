import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "@react-native-firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  serverTimestamp,
} from "@react-native-firebase/firestore";

const USERS = "users";
const DEFAULT_MESSAGES = "groupChatMessages";

const auth = getAuth();
const db = getFirestore();

function normalizeUsername(username) {
  return Array.from(username.trim().toLowerCase())
    .map((char) => char.codePointAt(0).toString(36))
    .join("-");
}

function normalizeNumber(number) {
  return number.replace(/\D/g, "");
}

function normalizeCollectionPart(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function buildChatCollectionName(chat) {
  const collectionName = [
    normalizeCollectionPart(chat?.lottery_name),
    normalizeCollectionPart(chat?.draw_date),
  ]
    .filter(Boolean)
    .join("_");

  return collectionName || DEFAULT_MESSAGES;
}

export function buildAccountKey(username, number) {
  const usernameKey = normalizeUsername(username);
  const numberKey = normalizeNumber(number);
  const accountKey = `${usernameKey}_${numberKey}`;

  return {
    usernameKey,
    numberKey,
    accountKey,
  };
}

export function watchChatUser(onChange) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onChange(null);
      return;
    }

    try {
      const snapshot = await getDoc(doc(db, USERS, firebaseUser.uid));
      onChange({
        uid: firebaseUser.uid,
        ...(snapshot.exists ? snapshot.data() : {}),
      });
    } catch {
      onChange({ uid: firebaseUser.uid, username: firebaseUser.email });
    }
  });
}

export function watchChatAuthUser(onChange) {
  return onAuthStateChanged(auth, onChange);
}

export async function createChatAccount({ username, email, number, password }) {
  const displayName = username.trim();
  const emailAddress = email.trim().toLowerCase();
  const account = buildAccountKey(username, number);

  if (displayName.length < 3) {
    throw new Error("Enter a username with at least 3 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)) {
    throw new Error("Enter a valid email address.");
  }

  if (account.numberKey.length < 6) {
    throw new Error("Enter a valid phone number.");
  }

  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const credential = await createUserWithEmailAndPassword(auth, emailAddress, password);
  const uid = credential.user.uid;
  const createdAt = serverTimestamp();
  const profile = {
    uid,
    username: displayName,
    email: emailAddress,
    usernameKey: account.usernameKey,
    phoneNumber: account.numberKey,
    accountKey: account.accountKey,
    createdAt,
    updatedAt: createdAt,
  };

  await setDoc(doc(db, USERS, uid), profile);

  return profile;
}

export async function signInChatUser({ email, password }) {
  const emailAddress = email.trim().toLowerCase();
  if (!emailAddress || !password) {
    throw new Error("Enter email and password.");
  }
  await signInWithEmailAndPassword(auth, emailAddress, password);
}

export function signOutChatUser() {
  return signOut(auth);
}

export function watchGroupMessages(collectionName, onChange, onError) {
  const messagesQuery = query(
    collection(db, collectionName || DEFAULT_MESSAGES),
    orderBy("createdAt", "desc"),
    limit(100),
  );

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs
        .map((snapshotDoc) => ({ id: snapshotDoc.id, ...snapshotDoc.data() }))
        .reverse();
      onChange(messages);
    },
    onError,
  );
}

export async function sendGroupMessage(user, text, collectionName) {
  const body = text.trim();
  if (!body) return;

  await addDoc(collection(db, collectionName || DEFAULT_MESSAGES), {
    text: body,
    uid: user.uid,
    username: user.username || "User",
    phoneNumber: user.phoneNumber || "",
    createdAt: serverTimestamp(),
  });
}
