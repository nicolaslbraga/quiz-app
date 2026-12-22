import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export default function History({ color }: { color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d="M5 20V12M12 20V4M19 20V9" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}
