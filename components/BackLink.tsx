"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export default function BackLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <a
      className={className}
      href={href}
      onClick={(e) => {
        e.preventDefault();
        if (window.history.length > 1) router.back();
        else router.push(href);
      }}
    >
      {children}
    </a>
  );
}
