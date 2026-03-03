import { db } from "@/drizzle/db";
import { accounts } from "@/drizzle/schema";
import { and, eq } from "drizzle-orm";

export async function getValidGoogleAccessToken(id: string) {
  const account = await db.query.accounts.findFirst({
    where: ({ userId, provider }) =>
      and(eq(userId, id), eq(provider, "google")),
  });

  if (!account) throw new Error("No Google account connected");

  const isExpired =
    account.expires_at && Date.now() / 1000 > account.expires_at;

  if (!isExpired) return account.access_token!;

  // Refresh token
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      grant_type: "refresh_token",
      refresh_token: account.refresh_token!,
    }),
  });

  const refreshed = await response.json();
  if (!response.ok) throw refreshed;

  const res = await db
    .update(accounts)
    .set({
      access_token: refreshed.access_token,
      expires_at: Math.floor(Date.now() / 1000 + refreshed.expires_in),
      refresh_token: refreshed.refresh_token ?? account.refresh_token,
    })
    .where(and(eq(accounts.userId, id), eq(accounts.provider, "google")));
  return refreshed.access_token;
}
