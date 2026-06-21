import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { firestoreDb, getOrCreateAnonymousUser } from "./client";

export type PropertyInput = {
  address: string;
  suburb?: string;
  state?: string;
  postcode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  dailyKwh?: number;
  hasSolar?: boolean;
  solarKw?: number;
  hasBattery?: boolean;
  batteryKwh?: number;
};

export type PropertyRecord = PropertyInput & {
  id: string;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
};

export async function createProperty(input: PropertyInput): Promise<string> {
  const user = await getOrCreateAnonymousUser();

  const payload = {
    ...input,
    ownerUid: user.uid,
    country: input.country ?? "Australia",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const ref = await addDoc(collection(firestoreDb, "properties"), payload);
  return ref.id;
}

export async function updateProperty(
  propertyId: string,
  input: Partial<PropertyInput>
): Promise<void> {
  const user = await getOrCreateAnonymousUser();

  const ref = doc(firestoreDb, "properties", propertyId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    throw new Error("Property not found.");
  }

  const existing = snapshot.data();

  if (existing.ownerUid !== user.uid) {
    throw new Error("You do not have permission to update this property.");
  }

  await updateDoc(ref, {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function getMyProperties(): Promise<PropertyRecord[]> {
  const user = await getOrCreateAnonymousUser();

  const q = query(
    collection(firestoreDb, "properties"),
    where("ownerUid", "==", user.uid),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnapshot) => ({
    id: docSnapshot.id,
    ...(docSnapshot.data() as Omit<PropertyRecord, "id">),
  }));
}