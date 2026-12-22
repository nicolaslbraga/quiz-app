import { View } from 'react-native';
import { Svg, Circle, Text } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { fonts } from '../../theme/fonts';

interface CircularProgressProps {
  progress: number;
}

const CircularProgress: React.FC<CircularProgressProps> = ({ progress }) => {
  const { colors, isDark } = useTheme();
  const radius = 41;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const progressStrokeDasharray = `${(circumference * progress) / 100} ${circumference}`;

  return (
    <View>
      <Svg height={2 * radius} width={2 * radius}>
        <Circle
          cx={radius}
          cy={radius}
          r={radius - strokeWidth / 2}
          fill="transparent"
          stroke={isDark ? colors.track : '#FAFAFA'}
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={radius}
          cy={radius}
          r={radius - strokeWidth / 2}
          fill="transparent"
          stroke="#6FD0D7"
          strokeWidth={progress > 0 ? strokeWidth : 0}
          transform={`rotate(-90 ${radius} ${radius})`}
          strokeDasharray={progressStrokeDasharray}
          strokeLinecap="round"
        />
        <Text
          x={radius}
          y={radius}
          fill={colors.text}
          fontSize={14}
          fontFamily={fonts.semiBold}
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          {`${progress}%`}
        </Text>
      </Svg>
    </View>
  );
};

export default CircularProgress;
