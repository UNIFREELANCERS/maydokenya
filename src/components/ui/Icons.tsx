import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const Icon = ({ children, ...props }: IconProps & { children: React.ReactNode }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>{children}</svg>
);

export const SearchIcon = (props: IconProps) => <Icon {...props}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></Icon>;
export const UserIcon = (props: IconProps) => <Icon {...props}><circle cx="12" cy="8" r="3.5" /><path d="M5 21c.7-4.2 3-6 7-6s6.3 1.8 7 6" /></Icon>;
export const HeartIcon = (props: IconProps) => <Icon {...props}><path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 5.9l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.3 1-1a5.5 5.5 0 0 0 0-7.8Z" /></Icon>;
export const BagIcon = (props: IconProps) => <Icon {...props}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></Icon>;
export const MailIcon = (props: IconProps) => <Icon {...props}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></Icon>;
export const PhoneIcon = (props: IconProps) => <Icon {...props}><path d="M7.2 3H4.8A1.8 1.8 0 0 0 3 4.8 16.2 16.2 0 0 0 19.2 21a1.8 1.8 0 0 0 1.8-1.8v-2.4l-4-1-1.4 2a12.8 12.8 0 0 1-8.4-8.4l2-1.4-2-5Z" /></Icon>;
export const MenuIcon = (props: IconProps) => <Icon {...props}><path d="M4 7h16M4 12h16M4 17h16" /></Icon>;
export const ChevronIcon = (props: IconProps) => <Icon {...props}><path d="m7 9 5 5 5-5" /></Icon>;
export const ArrowIcon = (props: IconProps) => <Icon {...props}><path d="M5 12h14M14 7l5 5-5 5" /></Icon>;
export const TruckIcon = (props: IconProps) => <Icon {...props}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></Icon>;
