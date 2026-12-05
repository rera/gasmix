import Svg, { Path, Rect } from 'react-native-svg';

type Props = {
  size?: number;
  color: string;
};

/** Chunky spout mark from assets/brand/pump-mark.svg. */
export function PumpMark({ size = 26, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" accessible={false}>
      <Path
        fill={color}
        fillRule="evenodd"
        d="M20 6 H48 A11 11 0 0 1 59 17 V62 H12 V17 A11 11 0 0 1 20 6 Z M23 17 H45 A5 5 0 0 1 50 22 V32 A5 5 0 0 1 45 37 H23 A5 5 0 0 1 18 32 V22 A5 5 0 0 1 23 17 Z M8 60 H54 A6 6 0 0 1 54 72 H8 A6 6 0 0 1 8 60 Z"
      />
      <Rect fill={color} x={52} y={13} width={24} height={16} rx={8} transform="rotate(-24 54 21)" />
    </Svg>
  );
}
