import { useState, useCallback } from "react";
import { DefaultAvatar } from "./DefaultAvatar";

interface RepAvatarProps {
  name: string;
  party: string;
  bioguideId?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

/**
 * Generates the bioguide image URL from a bioguide ID
 * e.g., "A000375" -> "https://bioguide.congress.gov/bioguide/photo/A/A000375.jpg"
 */
function getBioguideImageUrl(bioguideId: string): string {
  const firstLetter = bioguideId[0].toUpperCase();
  return `https://bioguide.congress.gov/bioguide/photo/${firstLetter}/${bioguideId}.jpg`;
}

const sizeClasses = {
  sm: "w-8 h-8",
  md: "w-12 h-12",
  lg: "w-16 h-16",
  xl: "w-20 h-20",
};

/**
 * Representative avatar with lazy-loaded bioguide images
 * Falls back to DefaultAvatar (initials) on error or if no bioguideId
 */
export function RepAvatar({
  name,
  party,
  bioguideId,
  size = "md",
  className = "",
}: RepAvatarProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    bioguideId ? "loading" : "error",
  );

  const handleLoad = useCallback(() => {
    setStatus("loaded");
  }, []);

  const handleError = useCallback(() => {
    setStatus("error");
  }, []);

  // No bioguide ID - show default avatar
  if (!bioguideId) {
    return (
      <DefaultAvatar
        name={name}
        party={party}
        size={size}
        className={className}
      />
    );
  }

  const imageUrl = getBioguideImageUrl(bioguideId);

  return (
    <div
      className={`${sizeClasses[size]} relative rounded-full overflow-hidden flex-shrink-0 ${className}`}
      role="img"
      aria-label={`Photo of ${name}`}
    >
      {/* Skeleton pulse while loading */}
      {status === "loading" && (
        <div className="absolute inset-0 bg-slate-700 animate-pulse" />
      )}

      {/* Actual image with native lazy loading */}
      {status !== "error" && (
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Fallback to DefaultAvatar on error */}
      {status === "error" && (
        <DefaultAvatar
          name={name}
          party={party}
          size={size}
          className="absolute inset-0"
        />
      )}
    </div>
  );
}
