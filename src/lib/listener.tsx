import { collection, query, where, onSnapshot, doc } from "firebase/firestore";
import { db } from "./firebase";     // adjust path

/* ------------------------------------------------------------------ */
/* 1️⃣  TRIBE‑SUBSCRIPTION LISTENER                                    */
/* ------------------------------------------------------------------ */
export const listenToTribeSubscriptions = (tribes: any[], callback: (
  type: "added" | "modified" | "removed",
  id: string,
  data: any
) => void) => {
  const tribeIds = tribes.map((t) => t.id);
  if (tribeIds.length === 0) return () => {};

  const chunkSize = 10;
  const unsubscribes: (() => void)[] = [];

  for (let i = 0; i < tribeIds.length; i += chunkSize) {
    const chunk = tribeIds.slice(i, i + chunkSize);
    const q = query(collection(db, "subscriptions"), where("tribeId", "in", chunk));

    let isInitial = true;

    unsubscribes.push(
      onSnapshot(
        q,
        (snap) => {
          if (isInitial) { isInitial = false; return; }     // ⬅ skip first batch

          snap.docChanges().forEach((change) => {
            callback(change.type as any, change.doc.id, change.doc.data());
          });
        },
        (err) => console.error("subscriptions listener error:", err)
      )
    );
  }

  return () => unsubscribes.forEach((u) => u());
};

/* ------------------------------------------------------------------ */
/* 2️⃣  INDIVIDUAL TRIBE DOCUMENT LISTENER                             */
/* ------------------------------------------------------------------ */
export const listenToDocuments = (
  tribes: any[],
  callback: (tribeId: string, data: any) => void
) => {
  const unsubscribes = tribes.map((tribe) => {
    const docRef = doc(db, "tribes", tribe.id);
    let isInitial = true;

    return onSnapshot(
      docRef,
      (snap) => {
        if (!snap.exists()) return;
        if (isInitial) { isInitial = false; return; }
        callback(tribe.id, snap.data());
      },
      (err) => console.error(`tribe ${tribe.id} listener error:`, err)
    );
  });

  return () => unsubscribes.forEach((u) => u());
};

/* ------------------------------------------------------------------ */
/* 3️⃣  USER’S TRIBES LISTENER                                        */
/* ------------------------------------------------------------------ */
export const listenToUserTribes = (
  userId: string,
  callback: (tribe: any) => void
) => {
  const q = query(collection(db, "tribes"), where("memberIds", "array-contains", userId));
  let isInitial = true;

  const unsubscribe = onSnapshot(
    q,
    (snap) => {
      if (isInitial) { isInitial = false; return; }

      snap.docChanges().forEach((c) => {
        callback({ id: c.doc.id, ...c.doc.data() });
      });
    },
    (err) => console.error("user tribes listener error:", err)
  );

  return unsubscribe;
};

/* ------------------------------------------------------------------ */
/* 4️⃣  PAYMENTS FOR SUBSCRIPTIONS LISTENER                            */
/* ------------------------------------------------------------------ */
export const listenToPaymentsForSubscriptionIds = (
  subscriptionIds: string[],
  callback: (type: "added" | "modified", id: string, data: any) => void
) => {
  if (!subscriptionIds.length) return () => {};

  const chunkSize = 10;
  const unsubscribes: (() => void)[] = [];

  for (let i = 0; i < subscriptionIds.length; i += chunkSize) {
    const chunk = subscriptionIds.slice(i, i + chunkSize);
    const q = query(collection(db, "payments"), where("subscriptionId", "in", chunk));

    let isInitial = true;

    unsubscribes.push(
      onSnapshot(
        q,
        (snap) => {
          if (isInitial) { isInitial = false; return; }

          snap.docChanges().forEach((change) => {
            if (change.type === "added" || change.type === "modified") {
              callback(change.type, change.doc.id, change.doc.data());
            }
          });
        },
        (err) => console.error("payments listener error:", err)
      )
    );
  }

  return () => unsubscribes.forEach((u) => u());
};
