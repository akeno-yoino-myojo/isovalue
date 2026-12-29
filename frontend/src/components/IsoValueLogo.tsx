import React from "react";

interface IsoValueLogoProps {
  className?: string;
}

/**
 * Minimal geometric brand mark for IsoValue:
 * nested hexagonal isochrone contours around a spatial value node.
 */
export default function IsoValueLogo({ className = "h-7 w-7" }: IsoValueLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="6" className="fill-[var(--accent)]" />
      <path
        d="M16 5.2L25.35 10.6V21.4L16 26.8L6.65 21.4V10.6L16 5.2Z"
        className="stroke-[var(--accent-fg)]"
        strokeWidth="1.9"
        strokeLinejoin="round"
        strokeOpacity="0.92"
      />
      <path
        d="M16 10.1L21.1 13.05V18.95L16 21.9L10.9 18.95V13.05L16 10.1Z"
        className="stroke-[var(--accent-fg)]"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeOpacity="0.58"
      />
      <circle cx="16" cy="16" r="2.75" fill="#2DD4BF" />
    </svg>
  );
}
