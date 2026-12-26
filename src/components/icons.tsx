import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const Line = ({ children, ...props }: IconProps) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {children}
  </svg>
);

export const BagIcon = (p: IconProps) => (
  <Line {...p}><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></Line>
);
export const MenuIcon = (p: IconProps) => <Line {...p}><path d="M4 7h16M4 12h16M4 17h10" /></Line>;
export const CloseIcon = (p: IconProps) => <Line {...p}><path d="m6 6 12 12M18 6 6 18" /></Line>;
export const PlusIcon = (p: IconProps) => <Line {...p}><path d="M12 6v12M6 12h12" /></Line>;
export const MinusIcon = (p: IconProps) => <Line {...p}><path d="M6 12h12" /></Line>;
/** Points left, which is forward in Arabic. */
export const ArrowIcon = (p: IconProps) => <Line {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Line>;
export const TrashIcon = (p: IconProps) => <Line {...p}><path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 11v5M13.5 11v5" /></Line>;

export const CameraIcon = (p: IconProps) => <Line {...p}><path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4V8Z" /><circle cx="12" cy="13" r="3.4" /></Line>;
export const HoopIcon = (p: IconProps) => <Line {...p}><circle cx="12" cy="13.5" r="7.5" /><path d="M10.5 6V3.5h3V6M9 14.5c1-3 5-3 6 0M12 12.5V17" /></Line>;
export const GridIcon = (p: IconProps) => <Line {...p}><path d="M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z" /></Line>;
export const MessageIcon = (p: IconProps) => <Line {...p}><path d="M4 5.5h16v11H11l-4 3.5v-3.5H4v-11ZM8 9.5h8M8 12.8h5" /></Line>;
export const IdeaIcon = (p: IconProps) => <Line {...p}><path d="M12 3.5a6 6 0 0 0-3.4 11c.6.4.9 1 .9 1.7h5c0-.7.3-1.3.9-1.7a6 6 0 0 0-3.4-11ZM10 19.5h4" /></Line>;
export const SettingsIcon = (p: IconProps) => <Line {...p}><path d="M4 7h8M17 7h3M4 17h3M12 17h8" /><circle cx="14.5" cy="7" r="2.3" /><circle cx="9.5" cy="17" r="2.3" /></Line>;
export const TourIcon = (p: IconProps) => <Line {...p}><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></Line>;
export const CheckIcon = (p: IconProps) => <Line {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Line>;

export const WhatsAppIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

export const TikTokIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z" />
  </svg>
);
