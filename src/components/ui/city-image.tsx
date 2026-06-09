import Image from "next/image";
import { CitySkyline } from "@/components/landing/city-skyline";
import { cityIdentity } from "@/lib/data/city-identity";
import { cityImage } from "@/lib/data/city-images";
import { cn } from "@/lib/utils";

interface CityImageProps {
  cityId: string;
  cityName: string;
  className?: string;
  /** Sizes hint for the optimized image. */
  sizes?: string;
  priority?: boolean;
}

/**
 * A city banner. If a licensed photo exists for the city it's served optimized
 * and lazy-loaded via next/image; otherwise a premium vector fallback (accent
 * gradient + tinted skyline) renders so there's never a missing-image gap.
 */
export function CityImage({ cityId, cityName, className, sizes = "100vw", priority }: CityImageProps) {
  const src = cityImage(cityId);
  const accent = cityIdentity(cityId).accent;

  if (src) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={src}
          alt={`${cityName} skyline`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081120] via-[#081120]/30 to-transparent" />
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden", className)}
      style={{ background: `linear-gradient(135deg, ${accent}1f, #0b1426 65%)` }}
    >
      <CitySkyline
        accent={accent}
        className="absolute inset-x-0 bottom-0 h-[78%] opacity-80 [mask-image:linear-gradient(to_top,black,transparent)]"
      />
    </div>
  );
}
