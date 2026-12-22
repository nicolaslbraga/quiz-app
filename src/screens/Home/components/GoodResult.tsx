import { ImageBackground, View, Text, StyleSheet } from 'react-native';
import CircularProgress from '../../../components/progress/CircularProgress';
import { useTheme, useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const image = require('../../../assets/images/goodResult.png');

interface GoodResultProps { }

const GoodResult: React.FC<GoodResultProps> = () => {
  const { isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <ImageBackground source={image} resizeMode="cover" style={styles.image} imageStyle={{ opacity: isDark ? 0.08 : 1 }}>
      <View style={styles.goodResult}>
        <CircularProgress progress={75} />

        <View style={styles.titleGoodResultContainer}>
          <Text style={styles.titleGoodResult}>Bom resultado!</Text>
          <Text style={styles.subTitleGoodResult}>
            Compartilhe sua conquista com seus amigos
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  image: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  goodResult: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    padding: 16,
  },
  titleGoodResultContainer: {
    flex: 1,
  },
  titleGoodResult: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  subTitleGoodResult: {
    marginTop: 8,
    color: colors.text,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: fonts.regular,
  },
});

export default GoodResult;