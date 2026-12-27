import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeading({
  title,
  eyebrow,
  description,
  action,
  id,
}: {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  action?: { href: string; label: string };
  id?: string;
}) {
  return (
    <div id={id} className="mb-5 flex flex-wrap items-end justify-between gap-3 scroll-mt-28">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--brand-2)]">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl font-bold leading-tight sm:text-[28px]">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-sm text-white/50">{description}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="chip rounded-full px-4 py-1.5 text-[13px] font-medium"
        >
          {action.label} →
        </Link>
      )}
    </div>
  );
}
