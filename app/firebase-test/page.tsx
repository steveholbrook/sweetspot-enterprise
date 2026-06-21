"use client";

import { useEffect, useState } from "react";
import {
  createProperty,
  getMyProperties,
  PropertyRecord,
} from "@/lib/firebase/property-store";
import { getOrCreateAnonymousUser } from "@/lib/firebase/client";

export default function FirebaseTestPage() {
  const [address, setAddress] = useState("20 Test Street, Sydney NSW 2000");
  const [dailyKwh, setDailyKwh] = useState(40);
  const [properties, setProperties] = useState<PropertyRecord[]>([]);
  const [status, setStatus] = useState("");
  const [uid, setUid] = useState("");

  async function refreshProperties() {
    const rows = await getMyProperties();
    setProperties(rows);
  }

  async function initialiseAuth() {
    try {
      const user = await getOrCreateAnonymousUser();
      setUid(user.uid);
      setStatus(`Signed in anonymously as ${user.uid}`);
      await refreshProperties();
    } catch (error) {
      console.error(error);
      setStatus(error instanceof Error ? error.message : "Anonymous auth failed.");
    }
  }

  async function handleSave() {
    setStatus("Saving...");

    try {
      const propertyId = await createProperty({
        address,
        state: "NSW",
        country: "Australia",
        dailyKwh,
        hasSolar: false,
        hasBattery: false,
      });

      setStatus(`Saved property: ${propertyId}`);
      await refreshProperties();
    } catch (error) {
      console.error(error);
      setStatus(error instanceof Error ? error.message : "Save failed.");
    }
  }

  useEffect(() => {
    initialiseAuth();
  }, []);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <h1 className="text-3xl font-bold">Firebase Property Test</h1>

      <div className="rounded-lg border bg-white p-4">
        <p className="text-sm font-medium">Firebase Auth UID</p>
        <p className="break-all text-sm text-gray-700">
          {uid || "Not signed in yet"}
        </p>
      </div>

      <div className="space-y-3 rounded-lg border bg-white p-4">
        <label className="block">
          <span className="text-sm font-medium">Address</span>
          <input
            className="mt-1 w-full rounded border p-2"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Daily kWh</span>
          <input
            className="mt-1 w-full rounded border p-2"
            type="number"
            value={dailyKwh}
            onChange={(event) => setDailyKwh(Number(event.target.value))}
          />
        </label>

        <button
          className="rounded bg-black px-4 py-2 text-white"
          onClick={handleSave}
        >
          Save property to Firebase
        </button>

        {status && <p className="text-sm">{status}</p>}
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">My saved properties</h2>

        {properties.map((property) => (
          <div key={property.id} className="rounded border bg-white p-3">
            <p className="font-medium">{property.address}</p>
            <p className="text-sm text-gray-600">
              Daily demand: {property.dailyKwh ?? "Not set"} kWh
            </p>
            <p className="text-xs text-gray-500">ID: {property.id}</p>
          </div>
        ))}
      </section>
    </main>
  );
}