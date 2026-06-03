import React from "react";
import { Link } from "react-router-dom";

export const LOGO_SRC = "/balay-job-portal-logo-transparent.png";

const iconSizeMap = {
  sm: "h-12 w-12",
  md: "h-14 w-14",
};

const fullSizeMap = {
  md: "w-[150px] sm:w-[170px]",
  lg: "w-[200px] sm:w-[220px]",
  xl: "w-[260px] sm:w-[300px]",
};

const BrandLogo = ({
  size = "sm",
  animated = false,
  linkToHome = false,
  className = "",
  display,
}) => {
  const useFull = display === "full" || (display !== "icon" && ["md", "lg", "xl"].includes(size));

  const logo = useFull ? (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${fullSizeMap[size] || fullSizeMap.md} ${className}`}
    >
      {animated && (
        <>
          <span className="logo-glow-pulse absolute -inset-4 rounded-3xl bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-600 opacity-60 blur-2xl" />
          <span className="logo-orbit absolute -inset-2 rounded-3xl border border-dashed border-indigo-400/40" />
        </>
      )}

      <span
        className={`logo-gradient-ring absolute inset-0 rounded-3xl p-[3px] ${
          animated ? "logo-ring-spin" : ""
        }`}
      >
        <span className="flex h-full w-full rounded-[1.35rem] bg-white" />
      </span>

      <span className="relative z-10 w-full rounded-2xl bg-white p-3 shadow-lg ring-1 ring-blue-100/80 sm:p-4">
        <img
          src={LOGO_SRC}
          alt="Balay Job Portal — Search. Apply. Succeed."
          className="h-auto w-full object-contain"
          draggable={false}
        />
      </span>
    </div>
  ) : (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${iconSizeMap[size] || iconSizeMap.sm} ${className}`}
    >
      {animated && (
        <>
          <span className="logo-glow-pulse absolute -inset-2 rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-600 opacity-60 blur-xl" />
          <span className="logo-orbit absolute -inset-1.5 rounded-full border border-dashed border-indigo-400/40" />
        </>
      )}

      <span
        className={`logo-gradient-ring absolute inset-0 rounded-full p-[2px] ${
          animated ? "logo-ring-spin" : ""
        }`}
      >
        <span className="block h-full w-full rounded-full bg-white" />
      </span>

      <span className="absolute inset-[3px] z-10 flex items-center justify-center overflow-hidden rounded-full bg-white shadow-md ring-1 ring-blue-100">
        <img
          src={LOGO_SRC}
          alt="Balay"
          className="h-full w-full object-contain p-0.5"
          draggable={false}
        />
      </span>
    </div>
  );

  if (linkToHome) {
    return (
      <Link to="/" className="inline-flex transition-transform hover:scale-[1.02]">
        {logo}
      </Link>
    );
  }

  return logo;
};

export default BrandLogo;
