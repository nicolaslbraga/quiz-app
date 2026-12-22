import { useCallback, useEffect, useState } from 'react';
import { FlatList, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchUsers, type UserList } from '../../api/users';
import ArrowBack from '../../assets/icons/ArrowBack';
import LoadStatus from '../../components/LoadStatus';
import Screen from '../../components/Screen';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { formatDate } from '../../utils/formatDate';

const Users = () => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [list, setList] = useState<UserList | null>(null);
  const [hasError, setHasError] = useState(false);

  const load = useCallback(() => {
    setHasError(false);
    fetchUsers()
      .then(setList)
      .catch((error) => {
        console.warn('Could not load the users', error);
        setHasError(true);
      });
  }, []);

  useEffect(load, [load]);

  return (
    <Screen>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Voltar">
          <ArrowBack />
        </TouchableOpacity>
        <Text style={styles.title}>Usuários</Text>
      </View>

      {list ? (
        <FlatList
          data={list.users}
          keyExtractor={({ id }) => String(id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
          ListHeaderComponent={
            <Text style={styles.detail}>
              {list.total > list.users.length
                ? `${list.total} contas. Mostrando as ${list.users.length} mais novas.`
                : `${list.total} ${list.total === 1 ? 'conta' : 'contas'}`}
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardText}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.detail}>{item.email}</Text>
                <Text style={styles.detail}>{`Criada em ${formatDate(item.createdAt)}`}</Text>
              </View>
              {item.role === 'admin' && <Text style={styles.role}>Admin</Text>}
            </View>
          )}
        />
      ) : (
        <LoadStatus errorTitle={hasError ? 'Não foi possível carregar os usuários' : undefined} onRetry={load} />
      )}
    </Screen>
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
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  content: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  detail: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  role: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    overflow: 'hidden',
    color: colors.text,
    backgroundColor: colors.primarySoft,
    fontSize: 12,
    fontFamily: fonts.semiBold,
  },
});

export default Users;
