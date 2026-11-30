export function FigmaIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 45" className={className} aria-hidden="true">
      <path d="M15 0H7.5a7.5 7.5 0 0 0 0 15H15V0z" fill="#F24E1E" />
      <path d="M15 0h7.5a7.5 7.5 0 0 1 0 15H15V0z" fill="#FF7262" />
      <path d="M15 15H7.5a7.5 7.5 0 0 0 0 15H15V15z" fill="#A259FF" />
      <circle cx="22.5" cy="22.5" r="7.5" fill="#1ABCFE" />
      <path d="M15 30H7.5A7.5 7.5 0 1 0 15 37.5V30z" fill="#0ACF83" />
    </svg>
  );
}

export function IllustratorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="4.5" fill="#330000" />
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="4.5"
        fill="none"
        stroke="#FF9A00"
        strokeWidth="1.6"
      />
      <text
        x="12"
        y="16.4"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize="10.5"
        fill="#FF9A00"
      >
        Ai
      </text>
    </svg>
  );
}

export function TrelloIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="4.5" fill="#0052CC" />
      <rect x="5" y="5" width="5.8" height="13" rx="1.2" fill="#FFFFFF" />
      <rect x="13.2" y="5" width="5.8" height="8.5" rx="1.2" fill="#FFFFFF" />
    </svg>
  );
}

export function PhotoshopIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="4.5" fill="#001E36" />
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="4.5"
        fill="none"
        stroke="#31A8FF"
        strokeWidth="1.6"
      />
      <text
        x="12"
        y="16.4"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize="10.5"
        fill="#31A8FF"
      >
        Ps
      </text>
    </svg>
  );
}

export function NotionIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="3"
        fill="#FFFFFF"
        stroke="#D4D4D4"
        strokeWidth="1"
      />
      <path
        d="M7.2 17.2V6.8h2.1l5.5 7.3V6.8h2v10.4h-2.1L9.2 9.9v7.3H7.2z"
        fill="#0B0D12"
      />
    </svg>
  );
}
