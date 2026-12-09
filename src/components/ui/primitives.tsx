import Link from "next/link";
import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { TechArt, type ArtKind } from "@/components/art/TechArt";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** The leaf shape from the logo, used as a bullet / accent mark. */
export function Leaf({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 26" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d="M0 26V12Q0 6.5 5 4.3L20 0V14Q20 18.5 15.5 20.5Z" fill="#03FE01" />
    </svg>
  );
}

export function Eyebrow({ children, tone = "light", index }: { children: ReactNode; tone?: "light" | "dark"; index?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-[0.8rem] font-semibold tracking-[0.08em] uppercase", tone === "dark" ? "text-navy-200" : "text-leaf-ink")}>
      {index && <span className={cn("font-display-latin tabular-nums", tone === "dark" ? "text-leaf" : "text-navy-900")}>{index}</span>}
      <span className={cn("h-px w-8", tone === "dark" ? "bg-leaf" : "bg-leaf-600")} />
      <span>{children}</span>
    </p>
  );
}

export function SectionHeading({
  eyebrow, title, description, tone = "light", index, align = "start", className, as: H = "h2",
}: {
  eyebrow?: string; title: string; description?: string; tone?: "light" | "dark"; index?: string; align?: "start" | "center";
  className?: string; as?: "h1" | "h2";
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center [&>p:first-child]:justify-center", className)} data-reveal>
      {eyebrow && <Eyebrow tone={tone} index={index}>{eyebrow}</Eyebrow>}
      <H className={cn("mt-5 text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.2] font-bold", tone === "dark" ? "text-white" : "text-navy-900")}>{title}</H>
      {description && <p className={cn("mt-5 text-lg leading-relaxed", tone === "dark" ? "text-navy-200" : "text-muted")}>{description}</p>}
    </div>
  );
}

type BtnVariant = "primary" | "leaf" | "ghost" | "outline-light" | "link";
const btn: Record<BtnVariant, string> = {
  primary: "bg-navy-900 text-white hover:bg-navy-800",
  leaf: "bg-leaf text-navy-950 hover:bg-leaf-300",
  ghost: "border border-navy-900/15 text-navy-900 hover:border-navy-900 hover:bg-navy-900 hover:text-white",
  "outline-light": "border border-white/30 text-white hover:border-leaf hover:text-leaf",
  link: "text-navy-900 underline-offset-8 hover:underline px-0! h-auto!",
};

export function ButtonLink({
  href, children, variant = "primary", className, icon = true, ...rest
}: { href: string; children: ReactNode; variant?: BtnVariant; className?: string; icon?: boolean } & Omit<ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      href={href}
      className={cn(
        "group/btn inline-flex h-13 items-center justify-center gap-3 px-7 text-[0.95rem] font-semibold transition-colors duration-300",
        btn[variant],
        className,
      )}
      {...rest}
    >
      <span>{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/btn:-translate-x-0.5"
        />
      )}
    </Link>
  );
}

/** Real photo when available; otherwise a labelled engineering illustration. */
export function Media({
  src, alt, art = "pump", className, sizes = "(min-width: 1024px) 50vw, 100vw", priority, placeholderLabel, reveal = true, imgClassName,
}: {
  src?: string | null; alt: string; art?: ArtKind; className?: string; sizes?: string; priority?: boolean; placeholderLabel?: string;
  reveal?: boolean; imgClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-navy-900", className)} data-reveal={reveal ? "image" : undefined}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", imgClassName)} />
      ) : (
        <>
          <TechArt kind={art} className="absolute inset-0" />
          {placeholderLabel && (
            <span className="absolute bottom-3 start-3 bg-navy-950/70 px-2 py-1 text-[0.68rem] tracking-wide text-navy-200 backdrop-blur">
              {placeholderLabel}
            </span>
          )}
        </>
      )}
    </div>
  );
}

export function Prose({ text, className }: { text?: string | null; className?: string }) {
  const paras = (text ?? "").split(/\n{2,}|\r\n\r\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={cn("prose-hw", className)}>
      {paras.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-6 border border-dashed border-navy-200 bg-paper p-10 md:p-14">
      <Leaf className="h-6 w-6" />
      <p className="max-w-xl text-lg text-navy-800">{title}</p>
      {action}
    </div>
  );
}
