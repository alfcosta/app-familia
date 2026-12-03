export interface AvatarOption {
  id: string;
  label: string;
  emoji: string;
  bgClass: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: "avatar-star", label: "Estrela", emoji: "⭐", bgClass: "bg-amber-100" },
  { id: "avatar-unicorn", label: "Unicórnio", emoji: "🦄", bgClass: "bg-pink-100" },
  { id: "avatar-cat", label: "Gatinha", emoji: "🐱", bgClass: "bg-orange-100" },
  { id: "avatar-butterfly", label: "Borboleta", emoji: "🦋", bgClass: "bg-sky-100" },
  { id: "avatar-flower", label: "Flor", emoji: "🌸", bgClass: "bg-rose-100" },
  { id: "avatar-rocket", label: "Foguete", emoji: "🚀", bgClass: "bg-indigo-100" },
  { id: "avatar-panda", label: "Panda", emoji: "🐼", bgClass: "bg-emerald-100" },
  { id: "avatar-crown", label: "Coroa", emoji: "👑", bgClass: "bg-yellow-100" },
];

export function getAvatarById(id: string | null | undefined): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === id) ?? AVATAR_OPTIONS[0];
}
