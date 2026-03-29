import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { userService } from '../../services/userService';
import { LoadingSpinner, EmptyState, ConfirmDialog, FAB } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { getInitials } from '../../utils';

const UserCard = ({ user, onEdit, onDelete }) => (
  <View style={styles.card}>
    <View style={styles.avatarWrap}>
      <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
    </View>
    <View style={styles.userInfo}>
      <Text style={styles.userName}>{user.name}</Text>
      <Text style={styles.userEmail}>{user.email}</Text>
      <View style={styles.metaRow}>
        <View style={[styles.roleBadge, { backgroundColor: user.role === 'ADMIN' ? Colors.primaryLight : Colors.secondaryLight }]}>
          <Text style={[styles.roleText, { color: user.role === 'ADMIN' ? Colors.primary : Colors.secondary }]}>
            {user.role}
          </Text>
        </View>
        {user.phone && (
          <Text style={styles.phone}>
            <Ionicons name="call-outline" size={11} /> {user.phone}
          </Text>
        )}
      </View>
    </View>
    <View style={styles.cardActions}>
      <TouchableOpacity style={[styles.actionBtn, styles.editBtn]} onPress={() => onEdit(user)}>
        <Ionicons name="create-outline" size={16} color={Colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => onDelete(user)}>
        <Ionicons name="trash-outline" size={16} color={Colors.error} />
      </TouchableOpacity>
    </View>
  </View>
);

const UsersScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to load users', text2: err.message });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await userService.deleteUser(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      Toast.show({ type: 'success', text1: 'User deleted' });
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Delete failed', text2: err.message });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading users..." />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Users</Text>
        <Text style={styles.headerCount}>{users.length} members</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadUsers(); }} colors={[Colors.primary]} />}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="No Users Found"
            message="Add users to your shop to get started."
            actionLabel="Add User"
            onAction={() => navigation.navigate('UserForm')}
          />
        }
        renderItem={({ item }) => (
          <UserCard
            user={item}
            onEdit={(u) => navigation.navigate('UserForm', { user: u })}
            onDelete={(u) => setDeleteTarget(u)}
          />
        )}
      />

      <FAB onPress={() => navigation.navigate('UserForm')} />

      <ConfirmDialog
        visible={!!deleteTarget}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: Colors.white },
  headerCount: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.8)' },
  list: { padding: Spacing.lg, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: { fontSize: Fonts.sizes.md, fontWeight: '700', color: Colors.white },
  userInfo: { flex: 1 },
  userName: { fontSize: Fonts.sizes.md, fontWeight: '700', color: Colors.textPrimary },
  userEmail: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginTop: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs, gap: Spacing.sm },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
  roleText: { fontSize: 10, fontWeight: '700' },
  phone: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
  cardActions: { gap: Spacing.xs },
  actionBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: { backgroundColor: Colors.primaryLight },
  deleteBtn: { backgroundColor: Colors.errorLight },
});

export default UsersScreen;
