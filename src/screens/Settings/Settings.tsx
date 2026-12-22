import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../components/Screen';
import ConfirmModal from '../../components/ConfirmModal';
import { useAuth, useUser } from '../../auth/AuthContext';
import { useProgress } from '../../progress/ProgressContext';
import { useTheme, useThemedStyles, type ThemeMode } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import appConfig from '../../../app.json';

const themeOptions: { mode: ThemeMode; label: string; description: string }[] = [
  { mode: 'light', label: 'Claro', description: 'Sempre com fundo claro' },
  { mode: 'dark', label: 'Escuro', description: 'Sempre com fundo escuro' },
  { mode: 'system', label: 'Automático', description: 'Segue o tema do aparelho' },
];

const Settings = () => {
  const { mode, setMode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { attempts, results, ratings, clearProgress } = useProgress();
  const navigation = useNavigation();
  const { signOut } = useAuth();
  const { name, email, role } = useUser();
  const [isSignOutModalVisible, setSignOutModalVisible] = useState(false);
  /** null while the confirmation is closed. */
  const [clearStatus, setClearStatus] = useState<'confirm' | 'clearing' | 'error' | null>(null);
  const hasProgress = [results, Object.keys(attempts), Object.keys(ratings)].some(({ length }) => length > 0);

  const handleClear = async () => {
    setClearStatus('clearing');
    try {
      await clearProgress();
      setClearStatus(null);
    } catch (error) {
      console.warn('Could not clear the progress', error);
      setClearStatus('error');
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Configurações</Text>

        <Text style={styles.sectionTitle}>Conta</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.label}>{name}</Text>
              <Text style={styles.description}>{email}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.row, styles.rowDivider]}
            onPress={() => navigation.navigate('ChangeEmail')}
            accessibilityRole="button"
          >
            <Text style={styles.label}>Mudar e-mail</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.row, styles.rowDivider]}
            onPress={() => navigation.navigate('ChangePassword')}
            accessibilityRole="button"
          >
            <Text style={styles.label}>Mudar senha</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.row, styles.rowDivider]}
            onPress={() => setSignOutModalVisible(true)}
            accessibilityRole="button"
          >
            <Text style={[styles.label, styles.dangerText]}>Sair da conta</Text>
          </TouchableOpacity>
        </View>

        {role === 'admin' && (
          <>
            <Text style={styles.sectionTitle}>Administração</Text>
            <View style={styles.card}>
              <TouchableOpacity
                style={styles.row}
                onPress={() => navigation.navigate('Quizzes')}
                accessibilityRole="button"
              >
                <View style={styles.rowText}>
                  <Text style={styles.label}>Quizzes</Text>
                  <Text style={styles.description}>Criar, editar e apagar</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.row, styles.rowDivider]}
                onPress={() => navigation.navigate('Users')}
                accessibilityRole="button"
              >
                <View style={styles.rowText}>
                  <Text style={styles.label}>Usuários</Text>
                  <Text style={styles.description}>Contas criadas no app</Text>
                </View>
              </TouchableOpacity>
            </View>
          </>
        )}

        <Text style={styles.sectionTitle}>Tema</Text>
        <View style={styles.card} accessibilityRole="radiogroup">
          {themeOptions.map((option, index) => {
            const isSelected = option.mode === mode;

            return (
              <TouchableOpacity
                key={option.mode}
                style={[styles.row, index > 0 && styles.rowDivider]}
                onPress={() => setMode(option.mode)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
              >
                <View style={styles.rowText}>
                  <Text style={styles.label}>{option.label}</Text>
                  <Text style={styles.description}>{option.description}</Text>
                </View>
                <View style={[styles.radio, isSelected && styles.radioSelected]}>
                  {isSelected && <View style={styles.radioDot} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Dados</Text>
        <TouchableOpacity
          style={[styles.card, styles.row]}
          onPress={() => setClearStatus('confirm')}
          disabled={!hasProgress}
          accessibilityRole="button"
        >
          <View style={styles.rowText}>
            <Text style={[styles.label, hasProgress ? styles.dangerText : styles.disabledText]}>Apagar meu progresso</Text>
            <Text style={styles.description}>Remove histórico, avaliações e quizzes em andamento</Text>
          </View>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Sobre</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={[styles.label, styles.rowText]}>Versão</Text>
            <Text style={styles.description}>{appConfig.expo.version}</Text>
          </View>
        </View>
      </ScrollView>

      <ConfirmModal
        isVisible={isSignOutModalVisible}
        title="Sair da conta?"
        message="Seu progresso continua salvo na conta para quando você voltar."
        confirmLabel="Sair"
        cancelLabel="Cancelar"
        onCancel={() => setSignOutModalVisible(false)}
        onConfirm={signOut}
      />
      <ConfirmModal
        isVisible={clearStatus !== null}
        isLoading={clearStatus === 'clearing'}
        title={clearStatus === 'error' ? 'Não foi possível apagar' : 'Apagar seu progresso?'}
        message={
          clearStatus === 'error'
            ? 'Confira sua conexão e tente de novo.'
            : 'Histórico, avaliações e quizzes em andamento serão apagados da sua conta, em todos os aparelhos. Não dá para desfazer.'
        }
        confirmLabel={clearStatus === 'error' ? 'Tentar de novo' : 'Apagar tudo'}
        cancelLabel="Cancelar"
        onCancel={() => setClearStatus(null)}
        onConfirm={handleClear}
      />
    </Screen>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  title: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 22,
    fontFamily: fonts.bold,
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 12,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  dangerText: {
    color: colors.wrong,
  },
  disabledText: {
    color: colors.disabled,
  },
  description: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  radio: {
    width: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 11,
  },
  radioSelected: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
});

export default Settings;
