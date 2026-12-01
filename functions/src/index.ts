/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import * as functions from "firebase-functions/v1";
import { getFirestore } from "firebase-admin/firestore";
import { initializeApp } from "firebase-admin/app";
import { onRequest } from "firebase-functions/v2/https"
import { defineSecret } from "firebase-functions/params"
import { getAppCheck } from "firebase-admin/app-check";

initializeApp();

export const createUserDocument = functions.auth.user().onCreate(
    async (user) => {
        const firestore = getFirestore();

        const userRef = firestore.collection("users").doc(user.uid);

        await userRef.create({
            name: user.displayName,
            email: user.email,
            graduatingYear: new Date().getFullYear()+1,
            bio: "",
        });
    },
);

const RE_TOKEN = defineSecret("ROBOTEVENTS_TOKEN");

export const re = onRequest({ secrets: [RE_TOKEN] }, async (req, res): Promise<void> => {
  if (req.method !== "GET") {
    res.status(405).send("Method not allowed");
    return;
  }

  const appCheckToken = req.header("X-Firebase-AppCheck");
  if (!appCheckToken) {
    res.status(401).send("Missing App Check token");
    return;
  }
  try {
    await getAppCheck().verifyToken(appCheckToken);
  } catch {
    res.status(401).send("Invalid App Check token");
    return;
  }

  const path = req.path.replace(/^\/api\/re\//, "");
  const qs = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
  let r: Response;
  let body: string;
  try {
    r = await fetch(`https://events.vex.com/api/v2/${path}${qs}`, {
      headers: { Authorization: `Bearer ${RE_TOKEN.value()}` },
      signal: AbortSignal.timeout(10_000),
    });
    body = await r.text();
  } catch (err) {
    const timeout = err instanceof Error && err.name === "TimeoutError";
    console.error("RobotEvents fetch failed", err);
    res.status(timeout ? 504 : 502);
    res.json({ error: timeout ? "Upstream timeout" : "Upstream unavailable" });
    return;
  }

  if (r.ok) res.set("Cache-Control", "public, max-age=300, s-maxage=300");
  res.status(r.status).type("json").send(body);
});
