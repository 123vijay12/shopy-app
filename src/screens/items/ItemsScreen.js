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
import { itemService } from '../../services/itemService';
import { useShop } from '../../context/ShopContext';
import { LoadingSpinner, EmptyState, ConfirmDialog, FAB } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { formatCurrency, getIconName } from '../../utils';

const ItemCard = ({ item, onEdit, onDelete }) => (
  <View style={styles.card}>
    <View style={[styles.iconWrap, { backgroundColor: item.status === 'active' ? Colors.primaryLight : Colors.borderLight }]}>
      <Ionicons name={getIconName(item.icon)} size={26} color={item.status === 'active' ? Colors.primary : Colors.textLight} />
    </View>
    <View style={styles.itemInfo}>
      <Text style={styles.itemName}>{item.name}</Text>
      <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
      <View style={styles.metaRow}>
        <View style={[styles.badge, { backgroundColor: item.status === 'active' ? Colors.secondaryLight : Colors.borderLight }]}>
          <Text style={[styles.badgeText, { color: item.status === 'active' ? Colors.secondary : Colors.textSecondary }]}>
            {item.status || 'active'}
          </Text>
        </View>
        <Text style={styles.stock}>
          <Ionicons name="layers-outline" size={11} /> {item.stock || 0} in stock
        </Text>
      </View>
    </View>
    <View style={styles.cardActions}>
      <TouchableOpacity style={[styles.actionBtn, styles.editBtn]} onPress={() => onEdit(item)}>
        <Ionicons name="create-outline" size={16} color={Colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => onDelete(item)}>
        <Ionicons name="trash-outline" size={16} color={Colors.error} />
      </TouchableOpacity>
    </View>
  </View>
);

const ItemsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { shopId } = useShop();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const data = shopId
        ? await itemService.getItemsByShop(shopId)
        : await itemService.getAllItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to load items', text2: err.message });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [shopId]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // Refresh when coming back from form
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadItems);
    return unsubscribe;
  }, [navigation, loadItems]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await itemService.deleteItem(deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      Toast.show({ type: 'success', text1: 'Item deleted' });
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Delete failed', text2: err.message });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading items..." />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Items</Text>
        <Text style={styles.headerCount}>{items.length} products</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadItems(); }} colors={[Colors.primary]} />}
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title="No Items Yet"
            message="Add products to your shop to start selling."
            actionLabel="Add Item"
            onAction={() => navigation.navigate('ItemForm')}
          />
        }
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            onEdit={(i) => navigation.navigate('ItemForm', { item: i })}
            onDelete={(i) => setDeleteTarget(i)}
          />
        )}
      />

      <FAB onPress={() => navigation.navigate('ItemForm')} />

      <ConfirmDialog
        visible={!!deleteTarget}
        title="Delete Item"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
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
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: Fonts.sizes.md, fontWeight: '700', color: Colors.textPrimary },
  itemPrice: { fontSize: Fonts.sizes.lg, fontWeight: '800', color: Colors.primary, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs, gap: Spacing.sm },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
  badgeText: { fontSize: 10, fontWeight: '700' },
  stock: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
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

export default ItemsScreen;
