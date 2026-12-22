import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ProgressBarProps {
  progress: number;
  height?: number;
  color?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, height = 6, color }) => {
  const { colors } = useTheme();

  return (
    <View style={{ height, borderRadius: height / 2, overflow: 'hidden', backgroundColor: colors.track }}>
      <View
        style={{
          width: `${progress}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: color ?? colors.primary,
        }}
      />
    </View>
  );
};

export default ProgressBar;
