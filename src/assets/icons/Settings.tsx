import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

export default function Settings({ color }: { color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d="M3.5 7.5H11M17 7.5H20.5M3.5 16.5H7M13 16.5H20.5" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
      <Circle cx={14} cy={7.5} r={3} stroke={color} strokeWidth={1.7} />
      <Circle cx={10} cy={16.5} r={3} stroke={color} strokeWidth={1.7} />
    </Svg>
  );
}
