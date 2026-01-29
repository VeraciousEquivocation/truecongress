interface DefaultAvatarProps {
  name?: string;
  party?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function DefaultAvatar({
  name,
  party,
  size = "md",
  className = "",
}: DefaultAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-20 h-20",
  };

  const iconSizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-10 h-10",
  };

  // Party-based background colors
  const getPartyBg = () => {
    switch (party?.toUpperCase()) {
      case "D":
      case "DEMOCRAT":
      case "DEMOCRATIC":
        return "bg-blue-600";
      case "R":
      case "REPUBLICAN":
        return "bg-red-600";
      case "I":
      case "INDEPENDENT":
        return "bg-purple-600";
      default:
        return "bg-slate-600";
    }
  };

  // Get initials from name
  const getInitials = () => {
    if (!name) return null;
    const parts = name.split(" ").filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0]?.[0]?.toUpperCase() || null;
  };

  const initials = getInitials();

  return (
    <div
      className={`${sizeClasses[size]} ${getPartyBg()} rounded-full flex items-center justify-center flex-shrink-0 ${className}`}
      role="img"
      aria-label={name ? `Avatar for ${name}` : "User avatar"}
    >
      {initials ? (
        <span
          className={`text-white font-semibold ${size === "sm" ? "text-xs" : size === "md" ? "text-sm" : size === "lg" ? "text-base" : "text-lg"}`}
        >
          {initials}
        </span>
      ) : (
        <svg
          className={`${iconSizeClasses[size]} text-white/80`}
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </svg>
      )}
    </div>
  );
}
