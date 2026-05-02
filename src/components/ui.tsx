import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

function joinClasses(...values: Array<string | undefined | false>) {
  return values.filter(Boolean).join(" ");
}

const buttonStyles: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-slate-900 to-slate-700 text-white shadow-[0_20px_60px_rgba(15,23,42,0.16)] transform transition-transform duration-200 hover:-translate-y-1",
  secondary: "border border-slate-200/80 bg-white/90 text-slate-900 hover:border-slate-300 hover:bg-white",
  ghost: "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
  danger: "bg-rose-500 text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600",
};

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={joinClasses(
        "rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_28px_90px_rgba(15,23,42,0.10)] backdrop-blur transition-transform duration-200 hover:-translate-y-1",
        className,
      )}
    />
  );
}

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={joinClasses(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60",
        buttonStyles[variant],
        className,
      )}
    />
  );
}

export function ButtonLink({
  href,
  className,
  variant = "primary",
  children,
}: {
  href: string;
  className?: string;
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={joinClasses(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2",
        buttonStyles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={joinClasses(
        "w-full rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-200/60",
        className,
      )}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={joinClasses(
        "min-h-32 w-full rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-200/60",
        className,
      )}
    />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={joinClasses(
        "w-full rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-200/60",
        className,
      )}
    />
  );
}

const badgeStyles = {
  neutral: "bg-white/90 text-slate-800",
  success: "bg-emerald-50 text-emerald-800",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-rose-50 text-rose-800",
  sky: "bg-sky-50 text-sky-800",
  violet: "bg-indigo-50 text-indigo-800",
  amber: "bg-amber-50 text-amber-800",
  emerald: "bg-emerald-50 text-emerald-800",
  rose: "bg-rose-50 text-rose-800",
  slate: "bg-slate-50 text-slate-800",
};

export type BadgeTone = keyof typeof badgeStyles;

const accentBarStyles: Record<BadgeTone, string> = {
  neutral: "bg-gradient-to-r from-slate-300 to-slate-400",
  success: "bg-gradient-to-r from-emerald-400 to-emerald-600",
  warning: "bg-gradient-to-r from-amber-400 to-amber-600",
  danger: "bg-gradient-to-r from-rose-400 to-rose-600",
  sky: "bg-gradient-to-r from-sky-400 to-cyan-400",
  violet: "bg-gradient-to-r from-indigo-400 to-violet-500",
  amber: "bg-gradient-to-r from-amber-400 to-orange-500",
  emerald: "bg-gradient-to-r from-emerald-400 to-emerald-600",
  rose: "bg-gradient-to-r from-rose-400 to-rose-600",
  slate: "bg-gradient-to-r from-slate-300 to-slate-500",
};

export function Badge({
  className,
  tone = "neutral",
  children,
}: {
  className?: string;
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span className={joinClasses("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", badgeStyles[tone], className)}>
      {children}
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl space-y-2">
        {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">{eyebrow}</p> : null}
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">{title}</h2>
        {description ? <p className="text-sm leading-6 text-slate-600">{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  accent = "sky",
}: {
  label: string;
  value: string | number;
  detail?: string;
  accent?: BadgeTone;
}) {
  return (
    <Card className="relative overflow-hidden p-5 bg-gradient-to-br from-white to-slate-50">
      <div className={joinClasses("absolute inset-x-0 top-0 h-1.5 rounded-b-md", accentBarStyles[accent])} />
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-4">
        <p className="text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
        <Badge tone={accent}>{accent}</Badge>
      </div>
      {detail ? <p className="mt-3 text-sm leading-6 text-slate-600">{detail}</p> : null}
    </Card>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-start gap-4 p-8 text-left">
      <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-700" />
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-slate-950">{title}</h3>
        <p className="max-w-xl text-sm leading-6 text-slate-600">{description}</p>
      </div>
      {action}
    </Card>
  );
}

export function AlertBanner({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof badgeStyles;
  children: ReactNode;
}) {
  return <div className={joinClasses("rounded-2xl border px-4 py-3 text-sm", badgeStyles[tone])}>{children}</div>;
}