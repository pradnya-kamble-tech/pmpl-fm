/**
 * Token management utilities for Spotify PKCE auth.
 * Handles reading the access token and refreshing it using the refresh token.
 */

const CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID!;
const REDIRECT_URI = "http://127.0.0.1:3000/callback";

/** Returns the stored access token, or null if not authenticated. */
export function getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("spotify_access_token");
}

/** Returns whether the stored token is expired (with a 60-second buffer). */
export function isTokenExpired(): boolean {
    if (typeof window === "undefined") return true;
    const expiresAt = localStorage.getItem("spotify_token_expires_at");
    if (!expiresAt) return true;
    return Date.now() > Number(expiresAt) - 60_000;
}

/** Clears all Spotify tokens from localStorage. */
export function clearTokens(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem("spotify_access_token");
    localStorage.removeItem("spotify_refresh_token");
    localStorage.removeItem("spotify_token_expires_at");
}

/**
 * Attempts to refresh the access token using the stored refresh token.
 * Returns the new access token, or null if refresh failed.
 */
export async function refreshAccessToken(): Promise<string | null> {
    if (typeof window === "undefined") return null;

    const refreshToken = localStorage.getItem("spotify_refresh_token");
    if (!refreshToken) return null;

    try {
        const body = new URLSearchParams();
        body.append("grant_type", "refresh_token");
        body.append("refresh_token", refreshToken);
        body.append("client_id", CLIENT_ID);

        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: body.toString(),
        });

        if (!response.ok) {
            console.error("Token refresh failed:", response.status);
            clearTokens();
            return null;
        }

        const data = await response.json();

        localStorage.setItem("spotify_access_token", data.access_token);

        if (data.refresh_token) {
            localStorage.setItem("spotify_refresh_token", data.refresh_token);
        }

        if (data.expires_in) {
            localStorage.setItem(
                "spotify_token_expires_at",
                String(Date.now() + data.expires_in * 1000)
            );
        }

        return data.access_token;
    } catch (err) {
        console.error("Token refresh error:", err);
        clearTokens();
        return null;
    }
}

/**
 * Gets a valid access token, refreshing it if needed.
 * Throws if the user is not authenticated.
 */
export async function getValidToken(): Promise<string> {
    const token = getAccessToken();

    if (!token) {
        throw new Error("Not authenticated with Spotify.");
    }

    if (isTokenExpired()) {
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
            throw new Error("Spotify session expired. Please reconnect Spotify.");
        }
        return refreshed;
    }

    return token;
}
