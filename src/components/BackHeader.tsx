import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ArrowBack from '../assets/icons/ArrowBack';
import { useThemedStyles } from '../theme/ThemeContext';
import type { Colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

const BackHeader = ({ title }: { title: string }) => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Voltar">
        <ArrowBack />
      </TouchableOpacity>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingBottom: 24,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
});

export default BackHeader;
