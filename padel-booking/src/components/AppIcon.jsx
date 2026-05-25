const ICONS = {
  brand: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 15.5c1.7-3.9 5.3-6.9 9.3-7.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M7.8 8.3a7.7 7.7 0 0 0 7.9 7.9" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="m15.7 8.3 2.2-2.2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  person: (
    <>
      <path d="M12 12a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5.5 18.2a6.8 6.8 0 0 1 13 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  account_circle: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 11.2a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.8 17.6a6.2 6.2 0 0 1 10.4 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  sports_tennis: (
    <>
      <path d="M14.5 4.8c2.4 1.8 4.1 4.8 4.1 8.2 0 2-.6 3.8-1.7 5.3" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M9.5 19.2a8.2 8.2 0 0 1 0-14.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M8.3 7.1c1.1.5 2.4.8 3.7.8s2.6-.3 3.7-.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M8.3 16.9c1.1-.5 2.4-.8 3.7-.8s2.6.3 3.7.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  sports: (
    <>
      <path d="M7.2 14.8a5 5 0 0 1 0-5.6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M16.8 14.8a5 5 0 0 0 0-5.6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M9.2 7.2a5 5 0 0 1 5.6 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M9.2 16.8a5 5 0 0 0 5.6 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </>
  ),
  event_available: (
    <>
      <rect x="4.5" y="5.5" width="15" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 4.5v3M16 4.5v3M4.5 9.5h15" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="m9.2 13 1.9 1.9 3.7-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </>
  ),
  chat: (
    <>
      <path d="M6 7.2A2.2 2.2 0 0 1 8.2 5h7.6A2.2 2.2 0 0 1 18 7.2v5.6a2.2 2.2 0 0 1-2.2 2.2H11l-3.8 3v-3H8.2A2.2 2.2 0 0 1 6 12.8V7.2Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
    </>
  ),
  chat_bubble: (
    <>
      <path d="M5.5 7.3A2.3 2.3 0 0 1 7.8 5h8.4a2.3 2.3 0 0 1 2.3 2.3v5.2a2.3 2.3 0 0 1-2.3 2.3h-4.4l-4.3 3.2v-3.2H7.8a2.3 2.3 0 0 1-2.3-2.3V7.3Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
    </>
  ),
  notifications: (
    <>
      <path d="M9 17h6c0-1.3-.5-1.9-1.1-2.7-.6-.8-.9-1.9-.9-3.7a3 3 0 1 0-6 0c0 1.8-.3 2.9-.9 3.7C6.5 15.1 6 15.7 6 17h3Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M10.2 18.1a1.9 1.9 0 0 0 3.6 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  dashboard: (
    <>
      <rect x="4.5" y="4.5" width="6.5" height="6.5" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="4.5" width="6.5" height="10" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4.5" y="13" width="6.5" height="6.5" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="16.5" width="6.5" height="3" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </>
  ),
  school: (
    <>
      <path d="m3.8 9.4 8.2-4.1 8.2 4.1-8.2 4.1-8.2-4.1Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M7.8 11.6V15c0 1.4 2 2.7 4.2 2.7s4.2-1.3 4.2-2.7v-3.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M20.2 9.8v4.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  event_busy: (
    <>
      <rect x="4.5" y="5.5" width="15" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 4.5v3M16 4.5v3M4.5 9.5h15" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="m10 12.2 4 4m0-4-4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  admin_panel_settings: (
    <>
      <path d="M12 4.5 6.5 7v4.9c0 3.1 2.1 5.9 5.5 7.6 3.4-1.7 5.5-4.5 5.5-7.6V7L12 4.5Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M9.4 12.3 11 13.9l3.6-3.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </>
  ),
  groups: (
    <>
      <path d="M9 11.2a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 12a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4.8 18a5.1 5.1 0 0 1 8.4-2.2M13.2 17.3a4.2 4.2 0 0 1 6-.1" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m15 15 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  logout: (
    <>
      <path d="M10 5.8H7.7A1.7 1.7 0 0 0 6 7.5v9A1.7 1.7 0 0 0 7.7 18.2H10" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M13.4 8.7 17 12l-3.6 3.3" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M9.7 12H17" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 4.8v1.5M12 17.7v1.5M19.2 12h-1.5M6.3 12H4.8M17.1 6.9l-1.1 1.1M8 16l-1.1 1.1M17.1 17.1 16 16M8 8 6.9 6.9"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </>
  ),
  check_circle: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m8.8 12.2 2.2 2.2 4.4-4.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </>
  ),
  close: (
    <>
      <path d="M7 7 17 17M17 7 7 17" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.9" />
    </>
  ),
  edit: (
    <>
      <path d="m7.3 16.7 1-3.6L15.6 5.8a1.6 1.6 0 0 1 2.3 0l.3.3a1.6 1.6 0 0 1 0 2.3l-7.3 7.3-3.6 1Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
      <path d="m13.8 7.6 2.6 2.6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </>
  ),
  delete: (
    <>
      <path d="M6.8 8.2h10.4M9.3 8.2V6.7a1.2 1.2 0 0 1 1.2-1.2h3a1.2 1.2 0 0 1 1.2 1.2v1.5M8.2 8.2l.6 9a1.4 1.4 0 0 0 1.4 1.3h3.6a1.4 1.4 0 0 0 1.4-1.3l.6-9M10.5 11.1v4.6M13.5 11.1v4.6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </>
  ),
  detail: (
    <>
      <path d="M12 6.2c4.1 0 7 3.3 8.1 5.8-1.1 2.5-4 5.8-8.1 5.8S5 14.5 3.9 12c1.1-2.5 4-5.8 8.1-5.8Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </>
  ),
};

export default function AppIcon({ name, size = 20, className = "" }) {
  const icon = ICONS[name] || ICONS.brand;

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      {icon}
    </svg>
  );
}
