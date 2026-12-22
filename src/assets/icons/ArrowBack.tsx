import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

export default function ArrowBack() {
  const { colors } = useTheme();

  return (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <Path d="M15.62 4.5L8.49999 11.62L15.62 18.74" stroke={colors.text} strokeWidth="1.2" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

