import { getStore } from "@netlify/blobs";
import { createHandler } from "../lib/core.mjs";

export default async (req) => {
  const store = getStore({ name: "yourspace", consistency: "strong" });
  return createHandler({ store, env: process.env })(req);
};

export const config = { path: "/api/*" };
