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
    <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            title="Trocar avatar"
            className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-sm ring-2 ring-indigo-200 transition hover:scale-105 ${currentAvatar.bgClass}`}
          >
            <span>{currentAvatar.emoji}</span>
            <span className="absolute -bottom-1 -right-1 rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              ✎
            </span>
          </button>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Meu Painel
            </p>
            <h1 className="text-xl font-bold text-slate-900">
              Olá, {displayName}!
            </h1>
            <p className="text-sm font-semibold text-indigo-600">
              {pointsBalance} pontos acumulados
            </p>
          </div>
        </div>

        <form action={signOut}>
          <button
            type="submit"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Sair
          </button>
        </form>
      </div>

      {pickerOpen && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="mb-2.5 text-xs font-semibold text-slate-500">
            Escolha seu avatar {isPending ? "(salvando...)" : ""}:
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
                    ? "ring-2 ring-indigo-600"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                <span className="text-2xl">{option.emoji}</span>
                <span className="text-[10px] font-medium text-slate-700">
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
