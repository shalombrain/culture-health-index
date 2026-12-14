import Link from "next/link";
import { assessment } from "@/config/assessment";

export function Header({ right }: { right?: React.ReactNode }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <Link href="/" className="serif text-lg tracking-tight">
        {assessment.brand.productName}
      </Link>
      <nav className="flex items-center gap-5 text-sm text-ink-2">{right}</nav>
    </header>
  );
}

export function Footer() {
  const { footer, credit, contactEmail } = assessment.brand;
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          {footer} · <span>{credit}</span>
        </p>
        <p className="flex gap-5">
          <Link href="/privacy" className="hover:text-ink">
            Privacy
          </Link>
          <a href={`mailto:${contactEmail}`} className="hover:text-ink">
            {contactEmail}
          </a>
        </p>
      </div>
    </footer>
  );
}

/** Shown while content is placeholder. Remove by setting draft: false in config. */
export function DraftBanner() {
  if (!assessment.draft) return null;
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-xs text-paper/80">
      Draft content: questions, scoring and archetype copy are placeholders pending final review.
    </div>
  );
}
