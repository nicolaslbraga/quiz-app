import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ApiError } from '../../../api/client';
import { cleanSvg } from '../../../api/quizEditor';
import QuizIcon from '../../../components/cards/QuizIcon';
import TextField from '../../../components/form/TextField';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';
import { MAX_SVG_LENGTH, SVG_COLORS } from '../quizDraft';

const TYPING_PAUSE_IN_MS = 600;

interface SvgFieldProps {
  svg: string;
  color: string;
  error?: string;
  onChangeSvg: (svg: string) => void;
  onChangeColor: (color: string) => void;
}

const SvgField: React.FC<SvgFieldProps> = ({ svg, color, error, onChangeSvg, onChangeColor }) => {
  const styles = useThemedStyles(createStyles);
  // Only what the API accepted is drawn, because a broken SVG can close the app.
  const [preview, setPreview] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string>();

  useEffect(() => {
    setPreview(null);
    setPreviewError(undefined);
    if (!svg.trim()) {
      return;
    }

    let isCurrent = true;
    const timeout = setTimeout(() => {
      cleanSvg(svg)
        .then((result) => isCurrent && setPreview(result.svg))
        .catch((failure) => {
          if (isCurrent) {
            const isRefused = failure instanceof ApiError && failure.status < 500;
            setPreviewError(isRefused ? failure.message : 'Não foi possível carregar a prévia. Confira sua conexão.');
          }
        });
    }, TYPING_PAUSE_IN_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timeout);
    };
  }, [svg]);

  return (
    <>
      <TextField
        label="Código do SVG"
        value={svg}
        onChangeText={onChangeSvg}
        error={previewError ?? error}
        placeholder="<svg ...>...</svg>"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        maxLength={MAX_SVG_LENGTH}
        multiline
      />
      <Text style={styles.hint}>Em sites de ícones, como lucide.dev, use a opção de copiar o SVG e cole aqui.</Text>

      <Text style={styles.label}>Cor de fundo</Text>
      <View style={styles.colors} accessibilityRole="radiogroup">
        {SVG_COLORS.map(({ value, label }) => (
          <TouchableOpacity
            key={value}
            style={[styles.color, value === color && styles.colorSelected]}
            onPress={() => onChangeColor(value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === color }}
            accessibilityLabel={label}
          >
            <View style={[styles.swatch, { backgroundColor: value }]} />
          </TouchableOpacity>
        ))}
      </View>

      {preview !== null && (
        <View style={styles.preview}>
          <QuizIcon svg={preview} color={color} />
          <Text style={styles.previewText}>É assim que o quiz vai aparecer.</Text>
        </View>
      )}
    </>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  hint: {
    marginTop: -8,
    marginBottom: 16,
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  label: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  colors: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    marginLeft: -4,
  },
  color: {
    padding: 3,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 22,
  },
  colorSelected: {
    borderColor: colors.text,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  previewText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
});

export default SvgField;
