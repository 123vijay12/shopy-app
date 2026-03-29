import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Animated,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { itemService } from '../../services/itemService';
import { salesService } from '../../services/salesService';
import { useShop } from '../../context/ShopContext';
import { LoadingSpinner, ConfirmDialog } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { formatCurrency, getIconName } from '../../utils';

const POSItemCard = ({ item, quantity, onAdd, onRemove }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleAddPress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.92, useNativeDriver: true, speed: 50 }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }),
    ]).start();
    onAdd();
  };

  const isSelected = quantity > 0;

  return (
    <Animated.View style={[styles.posCard, isSelected && styles.posCardSelected, { transform: [{ scale: scaleAnim }] }]}>
      <View style={[styles.posIconWrap, { backgroundColor: isSelected ? Colors.primary : Colors.primaryLight }]}>
        <Ionicons name={getIconName(item.icon)} size={28} color={isSelected ? Colors.white : Colors.primary} />
        {quantity > 0 && (
          <View style={styles.qtyBadge}>
            <Text style={styles.qtyBadgeText}>{quantity}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.posItemName, isSelected && styles.posItemNameSelected]} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={[styles.posItemPrice, isSelected && styles.posItemPriceSelected]}>
        {formatCurrency(item.price)}
      </Text>

      <View style={styles.posQtyRow}>
        {quantity > 0 ? (
          <>
            <TouchableOpacity style={styles.qtyBtn} onPress={onRemove}>
              <Ionicons name="remove" size={16} color={Colors.white} />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{quantity}</Text>
            <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnAdd]} onPress={handleAddPress}>
              <Ionicons name="add" size={16} color={Colors.white} />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.addBtn} onPress={handleAddPress}>
            <Ionicons name="add" size={18} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

const SalesScreen = () => {
  const insets = useSafeAreaInsets();
  const { shopId } = useShop();

  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({}); // { itemId: quantity }
  const [loading, setLoading] = useState(true);
  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const data = shopId
        ? await itemService.getItemsByShop(shopId)
        : await itemService.getAllItems();
      const activeItems = (Array.isArray(data) ? data : []).filter(
        (i) => i.status === 'active' || i.status == null
      );
      setItems(activeItems);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to load items', text2: err.message });
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const addToCart = (itemId) => {
    setCart((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => {
      const qty = (prev[itemId] || 0) - 1;
      if (qty <= 0) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: qty };
    });
  };

  const clearCart = () => setCart({});

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const item = items.find((i) => String(i.id) === String(id));
      return item ? { ...item, quantity: qty } : null;
    })
    .filter(Boolean);

  const totalAmount = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      Toast.show({ type: 'error', text1: 'Cart is empty' });
      return;
    }
    setCheckoutLoading(true);
    try {
      const payload = {
        shopId,
        items: cartItems.map((i) => ({ itemId: i.id, quantity: i.quantity })),
      };
      await salesService.createSale(payload);
      clearCart();
      setCheckoutVisible(false);
      Toast.show({ type: 'success', text1: 'Sale completed!', text2: `${formatCurrency(totalAmount)} recorded.` });
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Checkout failed', text2: err.message });
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading POS..." />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* POS Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Sales POS</Text>
          <Text style={styles.headerSub}>Tap items to add to cart</Text>
        </View>
        {totalItems > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={clearCart}>
            <Ionicons name="trash-outline" size={16} color={Colors.white} />
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Items Grid */}
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <POSItemCard
            item={item}
            quantity={cart[item.id] || 0}
            onAdd={() => addToCart(item.id)}
            onRemove={() => removeFromCart(item.id)}
          />
        )}
        ListFooterComponent={<View style={{ height: totalItems > 0 ? 180 : 40 }} />}
      />

      {/* Cart Summary Bar */}
      {totalItems > 0 && (
        <View style={styles.cartBar}>
          <View style={styles.cartInfo}>
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalItems}</Text>
            </View>
            <View style={styles.cartTextWrap}>
              <Text style={styles.cartItemCount}>{totalItems} item{totalItems > 1 ? 's' : ''}</Text>
              <Text style={styles.cartTotal}>{formatCurrency(totalAmount)}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.checkoutBtn} onPress={() => setCheckoutVisible(true)}>
            <Text style={styles.checkoutBtnText}>Checkout</Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>
      )}

      {/* Checkout Confirmation Modal */}
      <Modal visible={checkoutVisible} transparent animationType="slide" onRequestClose={() => setCheckoutVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Order Summary</Text>

            <ScrollView style={styles.orderList} showsVerticalScrollIndicator={false}>
              {cartItems.map((item) => (
                <View key={item.id} style={styles.orderItem}>
                  <View style={styles.orderIconWrap}>
                    <Ionicons name={getIconName(item.icon)} size={18} color={Colors.primary} />
                  </View>
                  <Text style={styles.orderItemName}>{item.name}</Text>
                  <Text style={styles.orderQty}>×{item.quantity}</Text>
                  <Text style={styles.orderItemTotal}>{formatCurrency(item.price * item.quantity)}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.orderDivider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
            </View>

            <TouchableOpacity
              style={[styles.confirmBtn, checkoutLoading && styles.confirmBtnDisabled]}
              onPress={handleCheckout}
              disabled={checkoutLoading}
            >
              {checkoutLoading ? (
                <Text style={styles.confirmBtnText}>Processing...</Text>
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color={Colors.white} style={{ marginRight: 8 }} />
                  <Text style={styles.confirmBtnText}>Confirm Sale</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setCheckoutVisible(false)}>
              <Text style={styles.cancelBtnText}>Continue Shopping</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerSub: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.8)' },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    gap: 4,
  },
  clearBtnText: { color: Colors.white, fontSize: Fonts.sizes.sm, fontWeight: '600' },
  grid: { padding: Spacing.sm },
  posCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    margin: 6,
    padding: Spacing.md,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  posCardSelected: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  posIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    position: 'relative',
  },
  qtyBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: Colors.error,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  qtyBadgeText: { color: Colors.white, fontSize: 10, fontWeight: '800' },
  posItemName: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 2,
    minHeight: 32,
  },
  posItemNameSelected: { color: Colors.primary },
  posItemPrice: {
    fontSize: Fonts.sizes.md,
    fontWeight: '800',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  posItemPriceSelected: { color: Colors.primary },
  posQtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 34,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnAdd: { backgroundColor: Colors.secondary },
  qtyText: {
    fontSize: Fonts.sizes.md,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginHorizontal: 12,
    minWidth: 20,
    textAlign: 'center',
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.textPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingBottom: Spacing.xl,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 12,
  },
  cartInfo: { flexDirection: 'row', alignItems: 'center' },
  cartBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  cartBadgeText: { color: Colors.white, fontWeight: '800', fontSize: Fonts.sizes.md },
  cartTextWrap: {},
  cartItemCount: { color: 'rgba(255,255,255,0.7)', fontSize: Fonts.sizes.xs },
  cartTotal: { color: Colors.white, fontSize: Fonts.sizes.lg, fontWeight: '800' },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  checkoutBtnText: { color: Colors.white, fontWeight: '700', fontSize: Fonts.sizes.md },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xxl,
    paddingTop: Spacing.md,
    maxHeight: '80%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  orderList: { maxHeight: 260 },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  orderIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  orderItemName: { flex: 1, fontSize: Fonts.sizes.md, fontWeight: '500', color: Colors.textPrimary },
  orderQty: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginHorizontal: Spacing.md },
  orderItemTotal: { fontSize: Fonts.sizes.md, fontWeight: '700', color: Colors.primary },
  orderDivider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.lg },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  totalLabel: { fontSize: Fonts.sizes.lg, fontWeight: '600', color: Colors.textPrimary },
  totalValue: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: Colors.primary },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.secondary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.md,
  },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmBtnText: { color: Colors.white, fontSize: Fonts.sizes.lg, fontWeight: '700' },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  cancelBtnText: { color: Colors.textSecondary, fontSize: Fonts.sizes.md, fontWeight: '500' },
});

export default SalesScreen;
