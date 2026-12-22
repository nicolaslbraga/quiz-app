import { View, StyleSheet } from 'react-native';
import { SvgXml } from 'react-native-svg';
import Book from '../../assets/icons/Book';
import Computer from '../../assets/icons/Computer';
import Megaphone from '../../assets/icons/Megaphone';
import Music from '../../assets/icons/Music';
import Soccer from '../../assets/icons/Soccer';

interface QuizIconProps {
  icon?: string;
  /** The quiz's own picture, already cleaned by the API. Drawn instead of the icon. */
  svg?: string | null;
  color: string;
  size?: number;
}

/** Color for the parts of the picture that do not choose one. */
const getContrastColor = (background: string) => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(background.slice(start, start + 2), 16));
  return red * 0.299 + green * 0.587 + blue * 0.114 > 150 ? '#333333' : '#FFFFFF';
};

const QuizIcon: React.FC<QuizIconProps> = ({ icon, svg, color, size = 50 }) => (
  <View style={[styles.container, { width: size, height: size, backgroundColor: color }]}>
    {svg ? (
      <SvgXml xml={svg} width={size * 0.6} height={size * 0.6} color={getContrastColor(color)} />
    ) : (
      <>
        {icon === 'computer' && <Computer />}
        {icon === 'soccer' && <Soccer />}
        {icon === 'music' && <Music />}
        {icon === 'book' && <Book color='#FFFFFF' />}
        {icon === 'megaphone' && <Megaphone color='#FFFFFF' />}
      </>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
});

export default QuizIcon;
