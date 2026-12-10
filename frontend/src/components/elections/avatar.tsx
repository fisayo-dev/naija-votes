import Image from "next/image";
import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

/** Candidate portrait, or initials when INEC's list has no public photo. */
export function Avatar({
  name,
  src,
  size = 48,
  className,
  priority,
}: {
  name: string;
  src: string | null;
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-primary", className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes={`${size * 2}px`} className="object-cover object-top" priority={priority} />
      ) : (
        <span className="font-semibold" aria-label={name}>{initials(name)}</span>
      )}
    </span>
  );
}

/** Candidate portrait with their party logo badged at the bottom right. */
export function CandidateAvatar({
  name,
  photo,
  party,
  partyLogo,
  size = 56,
  className,
  priority,
  ringColor,
}: {
  name: string;
  photo: string | null;
  party: string;
  partyLogo: string | null;
  size?: number;
  className?: string;
  priority?: boolean;
  /** Optional outer ring, e.g. a medal colour on the podium. */
  ringColor?: string;
}) {
  const badge = Math.round(size * 0.38);
  const ring = Math.max(2, Math.round(size * 0.04));
  return (
    <span
      className={cn("relative inline-flex shrink-0 rounded-full", className)}
      style={{
        width: size,
        height: size,
        ...(ringColor && { outline: `2px solid ${ringColor}`, outlineOffset: 3 }),
      }}
    >
      <Avatar name={name} src={photo} size={size} priority={priority} />
      <PartyLogo
        code={party}
        src={partyLogo}
        size={badge}
        className="absolute bottom-0 right-0 translate-x-[8%] translate-y-[8%] border-0"
        style={{ outline: `${ring}px solid var(--background)`, fontSize: Math.max(7, badge * 0.28) }}
      />
    </span>
  );
}

export function PartyLogo({
  code,
  src,
  size = 28,
  className,
  style,
}: {
  code: string;
  src: string | null;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white text-[10px] font-semibold text-neutral-900", className)}
      style={{ width: size, height: size, ...style }}
    >
      {src ? <Image src={src} alt={`${code} logo`} fill sizes={`${size * 2}px`} className="object-contain p-[3px]" /> : code}
    </span>
  );
}
