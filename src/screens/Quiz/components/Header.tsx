import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ArrowBack from '../../../assets/icons/ArrowBack';
import Clock from '../../../assets/icons/Clock';
import { formatTime } from '../../../utils/formatTime';
import { useTheme, useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface HeaderProps {
  title: string;
  remainingSeconds: number;
}

const Header: React.FC<HeaderProps> = ({ title, remainingSeconds }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const handleGoBack = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.header}>
      <View style={styles.alignment}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Voltar">
          <ArrowBack />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.clock}>
        <Clock color={colors.primary} />
        <Text style={styles.time}>
          {formatTime(remainingSeconds)}
        </Text>
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  alignment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  clock: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
  },
  time: {
    color: colors.primary,
    fontSize: 12,
    fontFamily: fonts.regular,
  },
});

export default Header;
