import Image from "next/image";
import Link from "next/link";

export function BrandMark({
  href = "/",
  size = "md",
  className = "",
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const px = size === "lg" ? 56 : size === "sm" ? 28 : 36;
  const text = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";

  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image
        src="/olama-icon.png"
        alt="Olama"
        width={px}
        height={px}
        className="rounded-xl"
        priority
      />
      <span className={`${text} font-semibold tracking-tight text-zinc-100`}>Olama</span>
    </Link>
  );
}
