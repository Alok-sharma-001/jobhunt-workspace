import React from 'react';

const PALETTES = [
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-sky-50 text-sky-700 border-sky-200',
  'bg-amber-50 text-amber-800 border-amber-200',
  'bg-indigo-50 text-indigo-700 border-indigo-200',
  'bg-rose-50 text-rose-700 border-rose-200',
  'bg-slate-100 text-slate-700 border-slate-200',
];

function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'CO';
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return cleaned.slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash % PALETTES.length;
}

interface CompanyAvatarProps {
  name?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CompanyAvatar({ name = 'Company', size = 'md' }: CompanyAvatarProps) {
  const palette = PALETTES[hashName(name)];
  const sizeClass =
    size === 'sm'
      ? 'w-7 h-7 text-[11px] rounded-md'
      : size === 'lg'
      ? 'w-11 h-11 text-sm rounded-xl'
      : 'w-9 h-9 text-xs rounded-lg';

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} ${palette} border font-semibold flex items-center justify-center shrink-0 select-none tracking-tight`}
    >
      {getInitials(name)}
    </div>
  );
}
