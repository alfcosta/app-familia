"use client";

import { useState } from "react";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PushOptIn() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEnablePush() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus("Notificações push não são suportadas neste navegador.");
      return;
    }

    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      setStatus("Chave VAPID pública ainda não configurada no ambiente.");
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("Permissão de notificação negada.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      });

      if (!res.ok) {
        throw new Error("Falha ao registrar dispositivo.");
      }

      setStatus("Notificações ativadas neste dispositivo!");
    } catch (err) {
      setStatus(
        err instanceof Error ? err.message : "Erro ao ativar notificações."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/90 to-violet-50/70 px-4 py-3.5">
      <div>
        <p className="text-xs font-bold text-indigo-950">
          Alertas e Resumo Diário
        </p>
        <p className="text-xs text-indigo-700/90">
          {status ??
            "Receba notificações instantâneas quando uma foto for enviada."}
        </p>
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={handleEnablePush}
        className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500 active:scale-95 disabled:opacity-60"
      >
        {loading ? "Ativando..." : "Ativar Alertas"}
      </button>
    </div>
  );
}
