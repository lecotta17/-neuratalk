"use client";

import Link from "next/link";

type Variant = "primary" | "dark" | "ghost" | "outline";

type Base = {
  children: React.ReactNode;
  className?: string;
  variant?: Variant;
};

type AsButton = Base &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type AsLink = Base & { href: string; onClick?: () => void };

const styles: Record<Variant, string> = {
  primary:
    "bg-accent text-accent-ink border-transparent hover:brightness-95 font-bold",
  dark: "bg-ink text-white border-transparent hover:opacity-90 font-medium",
  ghost: "bg-transparent text-ink border-transparent hover:bg-bg font-medium",
  outline:
    "bg-card text-ink border-card-border hover:border-ink/30 font-medium",
};

export default function Button(props: AsButton | AsLink) {
  const {
    children,
    className = "",
    variant = "primary",
    ...rest
  } = props;
  const cls = `inline-flex h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm transition disabled:opacity-50 ${styles[variant]} ${className}`;

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={cls} onClick={props.onClick}>
        {children}
      </Link>
    );
  }

  const buttonProps = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type="button" className={cls} {...buttonProps}>
      {children}
    </button>
  );
}
