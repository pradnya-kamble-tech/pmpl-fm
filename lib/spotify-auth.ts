"use client";

const CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;

export const REDIRECT_URI =
  "http://127.0.0.1:3000/callback";

export const SPOTIFY_SCOPES = [
  "streaming",
  "user-read-email",
  "user-read-private",
  "user-read-playback-state",
  "user-modify-playback-state",
].join(" ");

const ACCESS_TOKEN_KEY = "spotify_access_token";
const REFRESH_TOKEN_KEY = "spotify_refresh_token";
const EXPIRES_AT_KEY = "spotify_token_expires_at";
const STATE_KEY = "spotify_auth_state";
const VERIFIER_KEY = "spotify_code_verifier";
const SCOPE_KEY = "spotify_scope";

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
    String.fromCharCode(
      ...new Uint8Array(digest)
    )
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

  const codeVerifier =
    generateRandomString(128);

  const codeChallenge =
    await generateCodeChallenge(
      codeVerifier
    );

  const state =
    generateRandomString(32);

  localStorage.setItem(
    VERIFIER_KEY,
    codeVerifier
  );

  localStorage.setItem(
    STATE_KEY,
    state
  );

  const params = new URLSearchParams();

  params.set(
    "client_id",
    CLIENT_ID
  );

  params.set(
    "response_type",
    "code"
  );

  params.set(
    "redirect_uri",
    REDIRECT_URI
  );

  params.set(
    "scope",
    SPOTIFY_SCOPES
  );

  params.set(
    "state",
    state
  );

  params.set(
    "code_challenge_method",
    "S256"
  );

  params.set(
    "code_challenge",
    codeChallenge
  );

  return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

export async function refreshSpotifyAccessToken(): Promise<string> {
  if (!CLIENT_ID) {
    throw new Error(
      "NEXT_PUBLIC_SPOTIFY_CLIENT_ID is missing."
    );
  }

  const refreshToken =
    localStorage.getItem(
      REFRESH_TOKEN_KEY
    );

  if (!refreshToken) {
    throw new Error(
      "No Spotify refresh token available. Please reconnect Spotify."
    );
  }

  const body = new URLSearchParams();

  body.set(
    "grant_type",
    "refresh_token"
  );

  body.set(
    "refresh_token",
    refreshToken
  );

  body.set(
    "client_id",
    CLIENT_ID
  );

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },

      body: body.toString(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    if (
      data?.error === "invalid_grant"
    ) {
      clearSpotifySession();
    }

    throw new Error(
      data?.error_description ||
        data?.error ||
        "Spotify token refresh failed."
    );
  }

  if (!data.access_token) {
    throw new Error(
      "Spotify did not return a new access token."
    );
  }

  localStorage.setItem(
    ACCESS_TOKEN_KEY,
    data.access_token
  );

  if (data.refresh_token) {
    localStorage.setItem(
      REFRESH_TOKEN_KEY,
      data.refresh_token
    );
  }

  if (data.expires_in) {
    localStorage.setItem(
      EXPIRES_AT_KEY,
      String(
        Date.now() +
          data.expires_in * 1000
      )
    );
  }

  if (data.scope) {
    localStorage.setItem(
      SCOPE_KEY,
      data.scope
    );
  }

  return data.access_token;
}

export async function getValidSpotifyAccessToken(): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error(
      "Spotify authentication is only available in the browser."
    );
  }

  const accessToken =
    localStorage.getItem(
      ACCESS_TOKEN_KEY
    );

  const refreshToken =
    localStorage.getItem(
      REFRESH_TOKEN_KEY
    );

  const expiresAtRaw =
    localStorage.getItem(
      EXPIRES_AT_KEY
    );

  const expiresAt =
    expiresAtRaw
      ? Number(expiresAtRaw)
      : 0;

  const tokenStillValid =
    accessToken &&
    expiresAt &&
    Date.now() <
      expiresAt - 60_000;

  if (tokenStillValid) {
    return accessToken;
  }

  if (refreshToken) {
    return refreshSpotifyAccessToken();
  }

  if (accessToken) {
    return accessToken;
  }

  throw new Error(
    "Not authenticated with Spotify. Please connect Spotify first."
  );
}

export function clearSpotifySession(): void {
  localStorage.removeItem(
    ACCESS_TOKEN_KEY
  );

  localStorage.removeItem(
    REFRESH_TOKEN_KEY
  );

  localStorage.removeItem(
    EXPIRES_AT_KEY
  );

  localStorage.removeItem(
    SCOPE_KEY
  );

  localStorage.removeItem(
    VERIFIER_KEY
  );

  localStorage.removeItem(
    STATE_KEY
  );
}