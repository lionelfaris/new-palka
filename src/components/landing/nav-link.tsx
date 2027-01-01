"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Tautan menu. Halaman yang sedang dibuka digarisbawahi. */
export function NavLink({ href, className = "", children }: { href: string; className?: string; children: string }) {
  return (
    <Link
      href={href}
      aria-current={usePathname() === href ? "page" : undefined}
      className={`no-underline hover:underline aria-[current=page]:underline ${className}`}
    >
      {children}
    </Link>
  );
}
