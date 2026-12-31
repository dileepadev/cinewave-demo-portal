import Image from "next/image";
import { posterSrc } from "@/lib/format";

/** The picture is decoration here: the movie's title always stands next to it. */
export function Poster({
  url,
  sizes,
  className = "",
  priority,
}: {
  url: string | null | undefined;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative aspect-2/3 overflow-hidden rounded-lg bg-raised ${className}`}>
      {url && (
        <Image
          src={posterSrc(url)}
          alt=""
          fill
          sizes={sizes}
          preload={priority}
          className="object-cover"
        />
      )}
    </div>
  );
}
