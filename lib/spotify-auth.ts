"use client";

const CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;

export const getRedirectUri = () => typeof window !== "undefined" ? `${window.location.origin}/callback` : "http://127.0.0.1:3000/callback";

export const SPOTIFY_SCOPES = [
  "streaming",
  "user-read-email",
  "user-read-private",
  "user-read-playback-state",
  "user-modify-playback-state",
].join(" ");

function generateRandomString(length: number): string {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  const values = new Uint8Array(length);
  crypto.getRandomValues(values);

  return Array.from(
    values,
    (value) => characters[value % characters.length]
  ).join("");
}

async function generateCodeChallenge(
  verifier: string
): Promise<string> {
  const data = new TextEncoder().encode(verifier);

  const digest = await crypto.subtle.digest(
    "SHA-256",
    data
  );

  return btoa(
    String.fromCharCode(...new Uint8Array(digest))
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function createSpotifyAuthUrl(): Promise<string> {
  if (!CLIENT_ID) {
    throw new Error(
      "NEXT_PUBLIC_SPOTIFY_CLIENT_ID is missing."
    );
  }

  const codeVerifier = generateRandomString(128);
  const codeChallenge =
    await generateCodeChallenge(codeVerifier);
  const state = generateRandomString(32);

  // Save these BEFORE redirecting to Spotify.
  localStorage.setItem(
    "spotify_code_verifier",
    codeVerifier
  );

  localStorage.setItem(
    "spotify_auth_state",
    state
  );

  const params = new URLSearchParams();

  params.set("client_id", CLIENT_ID);
  params.set("response_type", "code");
  params.set("redirect_uri", getRedirectUri());
  params.set("scope", SPOTIFY_SCOPES);
  params.set("state", state);
  params.set("code_challenge_method", "S256");
  params.set("code_challenge", codeChallenge);

  return `https://accounts.spotify.com/authorize?${params.toString()}`;
}