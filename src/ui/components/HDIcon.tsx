export type HDIconName =
  | 'undo'
  | 'reset'
  | 'hint'
  | 'back'
  | 'gear'
  | 'star'
  | 'lock'
  | 'sun'
  | 'moon'
  | 'volume'
  | 'haptic'
  | 'grid'
  | 'chev'
  | 'check'
  | 'flame'
  | 'calendar';

interface HDIconProps {
  readonly name: HDIconName;
  readonly size?: number;
  readonly stroke?: string;
  readonly strokeWidth?: number;
  readonly fill?: string;
}

export function HDIcon({
  name,
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 1.8,
  fill = 'none',
}: HDIconProps) {
  const s = {
    width: size,
    height: size,
    fill,
    stroke,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (name) {
    case 'undo':
      return <svg viewBox="0 0 24 24" {...s}><path d="M4.5 10.5 C 7 6, 13 5, 17 7.5 C 20.5 10, 20.8 15, 18 18"/><path d="M4.5 10.5 L 4.1 5.8 M 4.5 10.5 L 9 9.6"/></svg>;
    case 'reset':
      return <svg viewBox="0 0 24 24" {...s}><path d="M5 7 C 7 4, 12 3, 15.5 5 C 19.5 7.5, 20.5 13, 17.5 17 C 14.5 20.8, 8.5 20.8, 5.5 17.2"/><path d="M5 7 L 5.2 2.8 M 5 7 L 9.2 7.4"/></svg>;
    case 'hint':
      return <svg viewBox="0 0 24 24" {...s}><path d="M9 16.5 C 9 15, 8.5 14, 7.5 13 C 6 11.5, 5.5 10, 5.7 8.5 C 6 5.8, 8.2 4, 11 4 C 14 4, 16 6, 16.2 8.5 C 16.4 10, 15.8 11.8, 14.3 13 C 13.2 14, 12.7 15.1, 12.8 16.5 Z"/><path d="M9 18 L 13 18 M 10 20 L 12 20"/></svg>;
    case 'back':
      return <svg viewBox="0 0 24 24" {...s}><path d="M15 5 L 7 12 L 15 19"/><path d="M7.5 12 L 19 12" opacity="0.7"/></svg>;
    case 'gear':
      return (
        <svg viewBox="0 0 24 24" {...s}>
          <circle cx="12" cy="12" r="3.2"/>
          <path d="M12 3 V5.3 M19.5 4.8 L 17.8 6.5 M21 12 L 19.4 12  M19.5 19.2 L 17.8 17.5 M12 21 V18.7 M4.5 19.2 L 6.2 17.5 M3 12 L 5.2 12"/>
        </svg>
      );
    case 'star':
      return <svg viewBox="0 0 24 24" {...s}><path d="M12 3.5 L 14.5 9.2 L 20.5 9.6 L 15.8 13.5 L 17.4 19.8 L 12 16.2 L 6.4 19.6 L 8.3 13.5 L 3.5 9.6 L 9.5 9.2 Z"/></svg>;
    case 'lock':
      return <svg viewBox="0 0 24 24" {...s}><rect x="5.5" y="11" width="13" height="9.5" rx="1.5"/><path d="M8 11 V7.5 C 8 5, 10 3.3, 12 3.3 C 14 3.3, 16 5, 16 7.5 V11"/></svg>;
    case 'sun':
      return <svg viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="4"/><path d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M4.8 4.8 L6.5 6.5 M17.5 17.5 L19.2 19.2 M4.8 19.2 L6.5 17.5 M17.5 6.5 L19.2 4.8"/></svg>;
    case 'moon':
      return <svg viewBox="0 0 24 24" {...s}><path d="M20 14.5 C 19 18, 15.5 20.5, 11.8 20.5 C 7 20.5, 3.5 17, 3.5 12.5 C 3.5 8.5, 6 5.2, 9.5 4.2 C 8.5 5.5, 8 7, 8 8.8 C 8 13, 11.5 16.5, 15.8 16.5 C 17.4 16.5, 18.8 15.8, 20 14.5 Z"/></svg>;
    case 'volume':
      return <svg viewBox="0 0 24 24" {...s}><path d="M4 9.5 V14.5 H7 L 12 18 V6 L7 9.5 Z"/><path d="M15 9 C 16.5 10, 16.5 14, 15 15" opacity="0.7"/><path d="M17.5 6.5 C 20.5 9, 20.5 15, 17.5 17.5" opacity="0.5"/></svg>;
    case 'haptic':
      return <svg viewBox="0 0 24 24" {...s}><rect x="8" y="3.5" width="8" height="17" rx="2"/><path d="M11.5 17 L 12.5 17" strokeWidth="2.2"/><path d="M4 8 L 2.5 9 M 4 12 L 2 12 M 4 16 L 2.5 15" opacity="0.7"/><path d="M20 8 L 21.5 9 M 20 12 L 22 12 M 20 16 L 21.5 15" opacity="0.7"/></svg>;
    case 'grid':
      return <svg viewBox="0 0 24 24" {...s}><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></svg>;
    case 'chev':
      return <svg viewBox="0 0 24 24" {...s}><path d="M9 5 L 16 12 L 9 19"/></svg>;
    case 'check':
      return <svg viewBox="0 0 24 24" {...s}><path d="M4.5 12.5 L 10 18 L 20 6"/></svg>;
    case 'flame':
      return <svg viewBox="0 0 24 24" {...s}><path d="M12 3 C 10 6, 8 8, 8 12 C 8 15.5, 10 19, 12 20.5 C 14 19, 16 15.5, 16 12 C 16 10, 14.5 8.5, 13.5 6.5 C 13 5.5, 12.5 4.3, 12 3 Z"/><path d="M11 16 C 11 14, 12 13, 12.5 12 C 13 13, 14 14, 14 16 C 14 17.5, 13 18.5, 12.5 19 C 12 18.5, 11 17.5, 11 16 Z" opacity="0.75"/></svg>;
    case 'calendar':
      return <svg viewBox="0 0 24 24" {...s}><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10 L 20.5 10 M 8 3.5 V6.5 M 16 3.5 V6.5"/></svg>;
  }
}
