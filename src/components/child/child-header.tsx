"use client";

import { useState, useTransition } from "react";
import { AVATAR_OPTIONS, getAvatarById } from "@/lib/avatars";
import { updateAvatar } from "@/app/app/actions";
import { signOut } from "@/app/login/actions";

interface ChildHeaderProps {
  displayName: string;
  avatarId: string;
  pointsBalance: number;
}

export function ChildHeader({
  displayName,
  avatarId,
  pointsBalance,
}: ChildHeaderProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(avatarId);
  const [isPending, startTransition] = useTransition();

  const currentAvatar = getAvatarById(selectedAvatar);

  function handleSelectAvatar(newId: string) {
    setSelectedAvatar(newId);
    setPickerOpen(false);
    startTransition(async () => {
      await updateAvatar(newId);
    });
  }

  return (
    <header className="relative overflow-hidden rounded-3xl border border-indigo-200/60 bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-5 text-white shadow-lg shadow-indigo-500/20">
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            title="Trocar avatar"
            className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-md ring-2 ring-white/40 transition active:scale-95 ${currentAvatar.bgClass}`}
          >
            <span>{currentAvatar.emoji}</span>
            <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-indigo-600 shadow">
              ✎
            </span>
          </button>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-100/80">
              Meu Espaço
            </p>
            <h1 className="text-xl font-bold tracking-tight">
              Olá, {displayName}
            </h1>
            <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
              <span className="tabular-nums">{pointsBalance}</span>
              <span className="text-indigo-100">pontos</span>
            </div>
          </div>
        </div>

        <form action={signOut}>
          <button
            type="submit"
            className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-95"
          >
            Sair
          </button>
        </form>
      </div>

      {pickerOpen && (
        <div className="relative mt-4 rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md">
          <p className="mb-2.5 text-xs font-semibold text-indigo-50">
            Escolha seu avatar {isPending ? "• salvando..." : ""}
          </p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {AVATAR_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectAvatar(option.id)}
                className={`flex flex-col items-center gap-1 rounded-xl p-2 text-center transition ${
                  option.bgClass
                } ${
                  selectedAvatar === option.id
                    ? "ring-2 ring-white shadow-md scale-105"
                    : "opacity-85 hover:opacity-100"
                }`}
              >
                <span className="text-2xl">{option.emoji}</span>
                <span className="text-[10px] font-semibold text-slate-700">
                  {option.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
