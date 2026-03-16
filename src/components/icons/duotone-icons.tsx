interface IconProps {
  size?: number;
  className?: string;
}

export function FreeSvgIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-free-svg-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#34d399"/><stop offset="1" stopColor="#059669"/></linearGradient></defs>
      <rect x="3" y="5" width="18" height="14" rx="3" fill="url(#g-free-svg-r)" opacity="0.15"/>
      <path d="M9.5 9.5L7 12l2.5 2.5M14.5 9.5L17 12l-2.5 2.5M13 8l-2 8" stroke="url(#g-free-svg-r)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function ThreeDIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-3d-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#a78bfa"/><stop offset="1" stopColor="#7c3aed"/></linearGradient></defs>
      <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" fill="url(#g-3d-r)" opacity="0.15"/>
      <path d="M12 2L3 7l9 5 9-5-9-5zM3 7v10l9 5V12M21 7v10l-9 5V12" stroke="url(#g-3d-r)" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  );
}

export function AnimatedIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-anim-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#fbbf24"/><stop offset="1" stopColor="#d97706"/></linearGradient></defs>
      <circle cx="12" cy="12" r="9" fill="url(#g-anim-r)" opacity="0.15"/>
      <path d="M13 2.05A10 10 0 0 1 21.95 11M18 7l-6 5.5V7" stroke="url(#g-anim-r)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="12" r="2" fill="url(#g-anim-r)"/>
    </svg>
  );
}

export function FigmaIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-figma-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#fb7185"/><stop offset="1" stopColor="#e11d48"/></linearGradient></defs>
      <rect x="5" y="3" width="14" height="18" rx="3" fill="url(#g-figma-r)" opacity="0.15"/>
      <circle cx="12" cy="12" r="3" stroke="url(#g-figma-r)" strokeWidth="1.75"/>
      <path d="M9 3h3v6H9a3 3 0 0 1 0-6zM12 3h3a3 3 0 0 1 0 6h-3M9 15a3 3 0 0 0 3-3V9H9a3 3 0 0 0 0 6zM9 21a3 3 0 0 0 3-3v-3H9a3 3 0 0 0 0 6z" stroke="url(#g-figma-r)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function OpenSourceIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-oss-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#38bdf8"/><stop offset="1" stopColor="#0284c7"/></linearGradient></defs>
      <circle cx="12" cy="12" r="9" fill="url(#g-oss-r)" opacity="0.15"/>
      <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" stroke="url(#g-oss-r)" strokeWidth="1.75"/>
      <path d="M8.5 12.5L12 16l7-8.5" stroke="url(#g-oss-r)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 8.5l2-2 2 2" stroke="url(#g-oss-r)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function CommercialIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-comm-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#f87171"/><stop offset="1" stopColor="#dc2626"/></linearGradient></defs>
      <path d="M12 2l2.9 5.8L21 8.9l-4.5 4.4 1 6.2L12 16.6l-5.5 2.9 1-6.2L3 8.9l6.1-1.1L12 2z" fill="url(#g-comm-r)" opacity="0.15"/>
      <path d="M12 2l2.9 5.8L21 8.9l-4.5 4.4 1 6.2L12 16.6l-5.5 2.9 1-6.2L3 8.9l6.1-1.1L12 2z" stroke="url(#g-comm-r)" strokeWidth="1.75" strokeLinejoin="round"/>
      <path d="M9.5 12.5l2 1.5 3-4" stroke="url(#g-comm-r)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function SearchIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-search-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#94a3b8"/><stop offset="1" stopColor="#475569"/></linearGradient></defs>
      <circle cx="10.5" cy="10.5" r="6.5" fill="url(#g-search-r)" opacity="0.12"/>
      <circle cx="10.5" cy="10.5" r="6.5" stroke="url(#g-search-r)" strokeWidth="1.75"/>
      <path d="M15.5 15.5L21 21" stroke="url(#g-search-r)" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  );
}

export function FilterIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-filter-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#94a3b8"/><stop offset="1" stopColor="#475569"/></linearGradient></defs>
      <rect x="3" y="4" width="18" height="16" rx="3" fill="url(#g-filter-r)" opacity="0.12"/>
      <path d="M4 8h16M4 12h12M4 16h8" stroke="url(#g-filter-r)" strokeWidth="1.75" strokeLinecap="round"/>
      <circle cx="17" cy="12" r="1.5" fill="url(#g-filter-r)"/>
      <circle cx="13" cy="16" r="1.5" fill="url(#g-filter-r)"/>
    </svg>
  );
}

export function PriceIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-price-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#34d399"/><stop offset="1" stopColor="#059669"/></linearGradient></defs>
      <circle cx="12" cy="12" r="9" fill="url(#g-price-r)" opacity="0.15"/>
      <circle cx="12" cy="12" r="9" stroke="url(#g-price-r)" strokeWidth="1.75"/>
      <path d="M12 6v12M9 8.5C9 7.67 10.34 7 12 7s3 .67 3 1.5S13.66 10 12 10s-3 .67-3 1.5S10.34 13 12 13s3 .67 3 1.5-1.34 1.5-3 1.5-3-.67-3-1.5" stroke="url(#g-price-r)" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

export function FormatIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-fmt-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#a78bfa"/><stop offset="1" stopColor="#7c3aed"/></linearGradient></defs>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="url(#g-fmt-r)" opacity="0.15"/>
      <path d="M7 8h4v4H7zM13 8h4v4h-4zM7 14h4v3H7zM13 14h4v3h-4z" stroke="url(#g-fmt-r)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function TypeIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-type-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#fb7185"/><stop offset="1" stopColor="#e11d48"/></linearGradient></defs>
      <rect x="3" y="5" width="18" height="14" rx="3" fill="url(#g-type-r)" opacity="0.15"/>
      <circle cx="9" cy="10" r="2.5" stroke="url(#g-type-r)" strokeWidth="1.5"/>
      <path d="M3 16l4.5-3 3 2 4-4L21 16" stroke="url(#g-type-r)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function StyleIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-style-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#fbbf24"/><stop offset="1" stopColor="#d97706"/></linearGradient></defs>
      <circle cx="12" cy="12" r="9" fill="url(#g-style-r)" opacity="0.12"/>
      <path d="M12 3a9 9 0 0 0 0 18V3z" fill="url(#g-style-r)" opacity="0.2"/>
      <circle cx="12" cy="12" r="9" stroke="url(#g-style-r)" strokeWidth="1.75"/>
      <circle cx="12" cy="12" r="3" stroke="url(#g-style-r)" strokeWidth="1.5"/>
    </svg>
  );
}

export function UseCaseIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id="g-uc-r" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop stopColor="#38bdf8"/><stop offset="1" stopColor="#0284c7"/></linearGradient></defs>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="url(#g-uc-r)" opacity="0.15"/>
      <path d="M8 12l3 3 5-6" stroke="url(#g-uc-r)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="3" y="3" width="18" height="18" rx="4" stroke="url(#g-uc-r)" strokeWidth="1.75"/>
    </svg>
  );
}
