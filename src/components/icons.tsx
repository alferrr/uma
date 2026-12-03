import Svg, { Circle, Path } from 'react-native-svg';

type IconProps = { size?: number; color?: string; strokeWidth?: number };

/** Uma mark: a sprout growing from the soil, inside a ring. */
export function LeafLogo({ size = 56, color = '#16923F', strokeWidth = 2.4 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <Circle cx={28} cy={28} r={26} stroke={color} strokeWidth={strokeWidth} />
      <Path d="M28 40V22" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path
        d="M28 30c-6.5 0-10-3.6-10-9.5 6.5 0 10 3.6 10 9.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path
        d="M28 27c0-5.9 3.5-9.5 10-9.5 0 5.9-3.5 9.5-10 9.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path d="M18 40h20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function ArrowRight({ size = 22, color = '#16923F', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 12h15M13 6l6 6-6 6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronLeft({ size = 22, color = '#FFFFFF', strokeWidth = 2.2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 5l-7 7 7 7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Chevrons({ color = 'rgba(255,255,255,0.85)' }: { color?: string }) {
  return (
    <Svg width={44} height={14} viewBox="0 0 44 14" fill="none">
      {[2, 17, 32].map((x) => (
        <Path
          key={x}
          d={`M${x} 2l5 5-5 5`}
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

export function WifiIcon({ size = 16, color = '#6E6E6A' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={19.3} r={1.3} fill={color} />
    </Svg>
  );
}

type StrokeIconProps = IconProps & { d: string };

function StrokeIcon({ d, size = 20, color = '#141414', strokeWidth = 1.8 }: StrokeIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={d}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export const CheckIcon = (p: IconProps) => <StrokeIcon {...p} d="M5 12.5l4.5 4.5L19 7.5" />;
export const DropIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M12 3.5c3.6 4.3 5.5 7.4 5.5 10a5.5 5.5 0 0 1-11 0c0-2.6 1.9-5.7 5.5-10Z" />
);
export const WarningIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M12 4 2.8 19.5h18.4L12 4ZM12 10v4.5M12 17.2v.1" />
);
export const QuestionIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M9.2 9a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.8v.5M12 17.2v.1M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z"
  />
);
export const ClockIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z" />
);
export const SproutIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M12 20v-8M12 12c-4 0-6-2.2-6-5.8 4 0 6 2.2 6 5.8ZM12 10c0-3.6 2-5.8 6-5.8 0 3.6-2 5.8-6 5.8Z"
  />
);
export const SearchIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14ZM16.5 16.5 20 20" />
);
export const PinIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11ZM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z"
  />
);
export const ArrowUpRight = (p: IconProps) => <StrokeIcon {...p} d="M7 17 17 7M9 7h8v8" />;
export const ChevronRight = (p: IconProps) => <StrokeIcon {...p} d="M9 5l7 7-7 7" />;
export const PlusIcon = (p: IconProps) => <StrokeIcon {...p} d="M12 5v14M5 12h14" />;
export const MinusIcon = (p: IconProps) => <StrokeIcon {...p} d="M5 12h14" />;
export const ChevronDown = (p: IconProps) => <StrokeIcon {...p} d="M6 9l6 6 6-6" />;

export const SunIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
  />
);
export const CloudIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M7.5 18.5a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 18.4 10.4 4.1 4.1 0 0 1 17.5 18.5h-10Z"
  />
);
export const PartlyCloudyIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M8 3v1.5M3.3 5.3l1 1M2 10h1.5M12.7 5.3l-1 1M8.5 20a3.5 3.5 0 0 1-.3-7A4.8 4.8 0 0 1 17.5 13.5 3.3 3.3 0 0 1 17 20H8.5Z"
  />
);
export const RainIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M7.5 15a4 4 0 0 1-.3-8A5.3 5.3 0 0 1 17.6 8 3.6 3.6 0 0 1 17 15H7.5ZM8 18.5l-1 2M12 18.5l-1 2M16 18.5l-1 2"
  />
);
export const StormIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M7.5 14a4 4 0 0 1-.3-8A5.3 5.3 0 0 1 17.6 7 3.6 3.6 0 0 1 17 14M13 12.5l-2.5 3.5h3l-2 3.5"
  />
);
export const FogIcon = (p: IconProps) => <StrokeIcon {...p} d="M4 8h16M6 12h12M4 16h16M8 20h8" />;
export const WindIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M3 9h10a2.5 2.5 0 1 0-2.5-2.5M3 15h14a2.5 2.5 0 1 1-2.5 2.5M3 12h7" />
);
export const UmbrellaIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M3 12a9 9 0 0 1 18 0H3ZM12 12v6.5a2 2 0 0 1-4 0" />
);
export const MoonIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />
);
export const TrashIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
  />
);
export const UserIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0" />
);
export const GlobeIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.5 12h17M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"
  />
);
export const SyncIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M20 11a8 8 0 0 0-14.5-3.5M4 4v4h4M4 13a8 8 0 0 0 14.5 3.5M20 20v-4h-4" />
);
export const LogOutIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 8l4 4-4 4M20 12H9" />
);
export const PencilIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />
);
export const UsersIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19.5a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14a6.5 6.5 0 0 1 3 5.5"
  />
);
export const HistoryIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3 4v4h4M12 8v4l3 2" />
);
export const ZoomInIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.5 4.5M11 8v6M8 11h6" />
);
export const ZoomOutIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.5 4.5M8 11h6" />
);
export const ScanIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"
  />
);
export const ImageIcon = (p: IconProps) => (
  <StrokeIcon {...p} d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01" />
);
export const QrIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2M16 16h2v2"
  />
);
export const PrinterIcon = (p: IconProps) => (
  <StrokeIcon
    {...p}
    d="M7 9V4h10v5M7 18H5a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z"
  />
);
