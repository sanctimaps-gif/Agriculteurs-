export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#294B35" />
      <path d="M6 33c6-4 12-5 18-5s12 1 18 5v4H6z" fill="#795B40" />
      <path d="M6 36c6-3 12-4 18-4s12 1 18 4" stroke="#E8DFC8" strokeWidth="1.2" fill="none" />
      <path d="M24 30V17" stroke="#E8EFE4" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 22c-6 0-9-4-9-8 5 0 9 3 9 8z" fill="#8DB580" />
      <path d="M24 19c0-6 4-9 9-9 0 5-3 9-9 9z" fill="#E8EFE4" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span className="font-serif text-xl font-semibold tracking-tight text-foret">
        Agri<span className="text-agri">Terre</span>
      </span>
    </span>
  );
}
