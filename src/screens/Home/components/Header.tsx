import { View, Text, StyleSheet } from 'react-native';
import { useUser } from '../../../auth/AuthContext';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const Header = () => {
  const { name } = useUser();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.header}>
      <View style={styles.alignment}>
        <View style={styles.avatarIcon}>
          <Text style={styles.initial}>{Array.from(name)[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          <Text style={styles.titleVariable}>Olá,</Text> {name}
        </Text>
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '5%',
  },
  alignment: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: 16,
  },
  avatarIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
  },
  initial: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  title: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  titleVariable: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
  },
});

export default Header;
