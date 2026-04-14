export function ProcureMaxLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer circle - represents global supply chain */}
      <circle
        cx="32"
        cy="32"
        r="30"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        opacity="0.2"
      />
      
      {/* Inner geometric elements - representing procurement workflow */}
      <g transform="translate(16, 16)">
        {/* Checkmark/Approval symbol */}
        <path
          d="M4 16 L12 24 L28 8"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
      
      {/* Supply chain nodes */}
      <circle cx="32" cy="12" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="52" cy="32" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="32" cy="52" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="12" cy="32" r="3" fill="currentColor" opacity="0.6" />
      
      {/* Connecting lines - supply chain connections */}
      <line x1="32" y1="12" x2="32" y2="20" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
      <line x1="52" y1="32" x2="44" y2="32" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
      <line x1="32" y1="52" x2="32" y2="44" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
      <line x1="12" y1="32" x2="20" y2="32" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
    </svg>
  );
}

export function ProcureMaxLogoCompact({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Simplified version for smaller displays */}
      <rect x="4" y="4" width="24" height="24" rx="6" stroke="currentColor" strokeWidth="2" fill="none" />
      <path
        d="M10 16 L14 20 L22 12"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
