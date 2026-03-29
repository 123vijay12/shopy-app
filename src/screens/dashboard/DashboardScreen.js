import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';
import { salesService } from '../../services/salesService';
import { itemService } from '../../services/itemService';
import { userService } from '../../services/userService';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { formatCurrency, formatDate } from '../../utils';

const StatCard = ({ icon, label, value, color, onPress }) => (
  <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress} activeOpacity={0.85}>
    <View style={[styles.statIcon, { backgroundColor: color + '18' }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <View style={styles.statInfo}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
    <Ionicons name="chevron-forward" size={16} color={Colors.textLight} />
  </TouchableOpacity>
);

const DashboardScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { shop } = useShop();

  const [stats, setStats] = useState({ sales: 0, items: 0, users: 0, revenue: 0 });
  const [recentSales, setRecentSales] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [sales, items, users] = await Promise.all([
        salesService.getAllSales().catch(() => []),
        itemService.getAllItems().catch(() => []),
        userService.getAllUsers().catch(() => []),
      ]);

      const salesArr = Array.isArray(sales) ? sales : [];
      const itemsArr = Array.isArray(items) ? items : [];
      const usersArr = Array.isArray(users) ? users : [];

      const totalRevenue = salesArr.reduce((sum, s) => sum + (s.totalAmount || s.total || 0), 0);

      setStats({
        sales: salesArr.length,
        items: itemsArr.length,
        users: usersArr.length,
        revenue: totalRevenue,
      });
      setRecentSales(salesArr.slice(0, 5));
    } catch {
      // silently ignore
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good day, {user?.username?.split(' ')[0] || 'Admin'} 👋</Text>
          <Text style={styles.date}>{today}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={22} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >
        {/* Shop banner */}
        {shop && (
          <View style={styles.shopBanner}>
            <View style={styles.shopIconWrap}>
              <Ionicons name="storefront" size={28} color={Colors.primary} />
            </View>
            <View style={styles.shopInfo}>
              <Text style={styles.shopName}>{shop.name}</Text>
              <Text style={styles.shopAddress}>{shop.address}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ACTIVE</Text>
            </View>
          </View>
        )}

        {/* Revenue highlight */}
        <View style={styles.revenueCard}>
          <Text style={styles.revenueLabel}>Total Revenue</Text>
          <Text style={styles.revenueValue}>{formatCurrency(stats.revenue)}</Text>
          <Text style={styles.revenueSubtext}>From {stats.sales} sales transactions</Text>
        </View>

        {/* Stats grid */}
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <StatCard
          icon="receipt-outline"
          label="Total Sales"
          value={stats.sales}
          color={Colors.primary}
          onPress={() => navigation.navigate('Sales')}
        />
        <StatCard
          icon="cube-outline"
          label="Products"
          value={stats.items}
          color={Colors.secondary}
          onPress={() => navigation.navigate('Items')}
        />
        <StatCard
          icon="people-outline"
          label="Users"
          value={stats.users}
          color="#e74c3c"
          onPress={() => navigation.navigate('Users')}
        />

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          {[
            { icon: 'cart', label: 'New Sale', screen: 'Sales', color: Colors.primary },
            { icon: 'cube', label: 'Add Item', screen: 'Items', color: Colors.secondary },
            { icon: 'person-add', label: 'Add User', screen: 'Users', color: '#e74c3c' },
            { icon: 'bar-chart', label: 'Reports', screen: 'Reports', color: '#f39c12' },
          ].map((a) => (
            <TouchableOpacity
              key={a.label}
              style={styles.actionBtn}
              onPress={() => navigation.navigate(a.screen)}
            >
              <View style={[styles.actionIcon, { backgroundColor: a.color + '18' }]}>
                <Ionicons name={a.icon} size={24} color={a.color} />
              </View>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Sales */}
        {recentSales.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recent Sales</Text>
            {recentSales.map((sale, i) => (
              <View key={sale.id || i} style={styles.saleItem}>
                <View style={styles.saleIconWrap}>
                  <Ionicons name="receipt" size={18} color={Colors.primary} />
                </View>
                <View style={styles.saleInfo}>
                  <Text style={styles.saleId}>Sale #{sale.id}</Text>
                  <Text style={styles.saleDate}>{formatDate(sale.createdDate || sale.createdAt)}</Text>
                </View>
                <Text style={styles.saleAmount}>
                  {formatCurrency(sale.totalAmount || sale.total || 0)}
                </Text>
              </View>
            ))}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '700',
    color: Colors.white,
  },
  date: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1, paddingHorizontal: Spacing.lg },
  shopBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  shopIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  shopInfo: { flex: 1 },
  shopName: { fontSize: Fonts.sizes.md, fontWeight: '700', color: Colors.textPrimary },
  shopAddress: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  badge: {
    backgroundColor: Colors.secondaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: Colors.secondary },
  revenueCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginVertical: Spacing.md,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  revenueLabel: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  revenueValue: { fontSize: 36, fontWeight: '800', color: Colors.white, marginVertical: 4 },
  revenueSubtext: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.7)' },
  sectionTitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 4,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  statInfo: { flex: 1 },
  statValue: { fontSize: Fonts.sizes.xl, fontWeight: '800', color: Colors.textPrimary },
  statLabel: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  actionBtn: { alignItems: 'center', flex: 1 },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  actionLabel: { fontSize: Fonts.sizes.xs, fontWeight: '600', color: Colors.textSecondary, textAlign: 'center' },
  saleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  saleIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  saleInfo: { flex: 1 },
  saleId: { fontSize: Fonts.sizes.md, fontWeight: '600', color: Colors.textPrimary },
  saleDate: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  saleAmount: { fontSize: Fonts.sizes.md, fontWeight: '700', color: Colors.secondary },
});

export default DashboardScreen;
