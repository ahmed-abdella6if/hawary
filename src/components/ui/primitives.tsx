import Link from "next/link";
import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { TechArt, type ArtKind } from "@/components/art/TechArt";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** Small accent mark used as a bullet (gold). */
export function Leaf({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 26" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d="M0 26V12Q0 6.5 5 4.3L20 0V14Q20 18.5 15.5 20.5Z" fill="var(--color-gold)" />
    </svg>
  );
}

export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark"; index?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center rounded-full px-4 py-1.5 text-[0.78rem] font-extrabold tracking-[0.04em]",
        tone === "dark" ? "bg-white/10 text-gold" : "bg-navy-50 text-sky-ink",
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow, title, description, tone = "light", align = "start", className, as: H = "h2",
}: {
  eyebrow?: string; title: string; description?: string; tone?: "light" | "dark"; index?: string; align?: "start" | "center";
  className?: string; as?: "h1" | "h2";
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)} data-reveal>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <H className={cn("mt-4 text-[clamp(1.75rem,3.4vw,2.6rem)] leading-[1.25] font-extrabold", tone === "dark" ? "text-white" : "text-navy-900")}>{title}</H>
      <div className={cn("divider-grad mt-4", align === "center" && "mx-auto")} aria-hidden="true" />
      {description && <p className={cn("mt-4 text-base leading-[1.9] sm:text-[1.05rem]", tone === "dark" ? "text-navy-300" : "text-muted")}>{description}</p>}
    </div>
  );
}

type BtnVariant = "primary" | "leaf" | "ghost" | "outline-light" | "link";
const btn: Record<BtnVariant, string> = {
  primary: "bg-navy-900 text-white hover:bg-navy-800 hover:-translate-y-0.5",
  leaf: "btn-gold text-white hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgb(240_165_0/0.5)]",
  ghost: "border-2 border-navy-100 bg-white text-navy-900 hover:border-sky hover:text-sky-ink",
  "outline-light": "border-2 border-white/30 text-white hover:border-white hover:bg-white/10",
  link: "text-navy-900 underline-offset-8 hover:underline px-0! h-auto!",
};

export function ButtonLink({
  href, children, variant = "primary", className, icon = true, ...rest
}: { href: string; children: ReactNode; variant?: BtnVariant; className?: string; icon?: boolean } & Omit<ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      href={href}
      className={cn(
        "group/btn inline-flex h-12 items-center justify-center gap-2.5 rounded-[10px] px-7 text-[0.95rem] font-extrabold transition-all duration-300",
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
    <div className={cn(!/(^|\s)(absolute|fixed)(\s|$)/.test(className ?? "") && "relative", "overflow-hidden bg-navy-950", className)} data-reveal={reveal ? "image" : undefined}>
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
    <div className="flex flex-col items-start gap-6 rounded-[18px] border-2 border-dashed border-navy-100 bg-paper p-10 md:p-14">
      <Leaf className="h-6 w-6" />
      <p className="max-w-xl text-lg text-navy-800">{title}</p>
      {action}
    </div>
  );
}
