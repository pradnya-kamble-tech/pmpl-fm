"use client";

import { useEffect, useRef, useState } from "react";

const CLIENT_ID =
  process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;

const REDIRECT_URI =
  "http://127.0.0.1:3000/callback";

export default function CallbackPage() {
  const hasRun = useRef(false);

  const [message, setMessage] =
    useState("Connecting to Spotify...");

  const [details, setDetails] =
    useState("");

  useEffect(() => {
    if (hasRun.current) {
      return;
    }

    hasRun.current = true;

    async function exchangeCode() {
      try {
        if (!CLIENT_ID) {
          setMessage(
            "Spotify configuration error"
          );

          setDetails(
            "NEXT_PUBLIC_SPOTIFY_CLIENT_ID is missing."
          );

          return;
        }

        const params =
          new URLSearchParams(
            window.location.search
          );

        const code =
          params.get("code");

        const state =
          params.get("state");

        const spotifyError =
          params.get("error");

        if (spotifyError) {
          setMessage(
            "Spotify authorization failed"
          );

          setDetails(
            spotifyError
          );

          return;
        }

        if (!code) {
          setMessage(
            "No authorization code received"
          );

          setDetails(
            "Spotify did not return an authorization code."
          );

          return;
        }

        const savedState =
          localStorage.getItem(
            "spotify_auth_state"
          );

        const codeVerifier =
          localStorage.getItem(
            "spotify_code_verifier"
          );

        if (!savedState) {
          setMessage(
            "Missing Spotify state"
          );

          setDetails(
            "Please start the Spotify connection again from PMPL FM."
          );

          return;
        }

        if (
          !state ||
          state !== savedState
        ) {
          setMessage(
            "Security verification failed"
          );

          setDetails(
            "The Spotify state value does not match."
          );

          return;
        }

        if (!codeVerifier) {
          setMessage(
            "Missing PKCE verifier"
          );

          setDetails(
            "Please start the Spotify connection again."
          );

          return;
        }

        setMessage(
          "Connecting your Spotify..."
        );

        const body =
          new URLSearchParams();

        body.set(
          "client_id",
          CLIENT_ID
        );

        body.set(
          "grant_type",
          "authorization_code"
        );

        body.set(
          "code",
          code
        );

        body.set(
          "redirect_uri",
          REDIRECT_URI
        );

        body.set(
          "code_verifier",
          codeVerifier
        );

        const response =
          await fetch(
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

        const data =
          await response.json();

        if (!response.ok) {
          setMessage(
            "Spotify token exchange failed"
          );

          setDetails(
            `${data?.error || "Unknown error"}\n\n${
              data?.error_description || ""
            }`
          );

          return;
        }

        if (!data.access_token) {
          setMessage(
            "Spotify did not return an access token"
          );

          setDetails(
            "Please reconnect Spotify."
          );

          return;
        }

        const scopes =
          String(
            data.scope || ""
          ).split(" ");

        if (
          !scopes.includes("streaming")
        ) {
          setMessage(
            "Spotify playback permission missing"
          );

          setDetails(
            "Reconnect Spotify and approve the playback permission."
          );

          return;
        }

        localStorage.setItem(
          "spotify_access_token",
          data.access_token
        );

        if (data.refresh_token) {
          localStorage.setItem(
            "spotify_refresh_token",
            data.refresh_token
          );
        }

        if (data.expires_in) {
          localStorage.setItem(
            "spotify_token_expires_at",
            String(
              Date.now() +
                data.expires_in * 1000
            )
          );
        }

        if (data.scope) {
          localStorage.setItem(
            "spotify_scope",
            data.scope
          );
        }

        localStorage.removeItem(
          "spotify_code_verifier"
        );

        localStorage.removeItem(
          "spotify_auth_state"
        );

        setMessage(
          "Spotify connected successfully! 🎵"
        );

        setDetails(
          "Your PMPL FM soundtrack is ready."
        );

        setTimeout(() => {
          window.location.replace("/");
        }, 1000);
      } catch (error) {
        console.error(
          "Spotify connection error:",
          error
        );

        setMessage(
          "Connection error"
        );

        setDetails(
          error instanceof Error
            ? error.message
            : "Unknown error occurred."
        );
      }
    }

    exchangeCode();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
      <div className="max-w-xl text-center">
        <div className="mb-6 text-5xl">
          🎧
        </div>

        <h1 className="text-3xl font-bold">
          {message}
        </h1>

        {details && (
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-white/60">
            {details}
          </p>
        )}
      </div>
    </main>
  );
}