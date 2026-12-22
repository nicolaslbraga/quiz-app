import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, type TextInputProps } from 'react-native';
import { useTheme, useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  isPassword?: boolean;
}

const TextField: React.FC<TextFieldProps> = ({ label, error, isPassword = false, ...inputProps }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isHidden, setHidden] = useState(isPassword);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, error !== undefined && styles.fieldError]}>
        <TextInput
          style={[styles.input, inputProps.multiline && styles.multiline]}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={isHidden}
          accessibilityLabel={label}
          {...inputProps}
        />
        {isPassword && (
          <TouchableOpacity
            style={styles.toggle}
            onPress={() => setHidden(!isHidden)}
            accessibilityRole="button"
            accessibilityLabel={isHidden ? 'Mostrar senha' : 'Esconder senha'}
          >
            <Text style={styles.toggleText}>{isHidden ? 'Mostrar' : 'Esconder'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error !== undefined && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 6,
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.wrong,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: colors.text,
    // Below 16, iPhone browsers zoom in when the field is focused.
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  multiline: {
    minHeight: 80,
    // Long texts scroll inside the field.
    maxHeight: 160,
    textAlignVertical: 'top',
  },
  toggle: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  toggleText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.semiBold,
  },
  error: {
    marginTop: 6,
    color: colors.wrong,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
});

export default TextField;
