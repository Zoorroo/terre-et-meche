import Image from "next/image";

import { CeramicArt } from "@/components/ceramic-art";
import type { Media } from "@/domain/types";

export function MediaView({
  media,
  className = "absolute inset-0 h-full w-full",
  decorative = false,
  priority = false,
}: {
  media: Media;
  className?: string;
  decorative?: boolean;
  priority?: boolean;
}) {
  if (media.type === "art") {
    return <CeramicArt art={media.art} alt={media.alt} className={className} decorative={decorative} />;
  }
  return (
    <Image
      src={media.url}
      alt={decorative ? "" : media.alt}
      fill
      sizes="(min-width: 1024px) 40vw, 100vw"
      className="object-cover"
      priority={priority}
      aria-hidden={decorative ? true : undefined}
    />
  );
}
