import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { reportService } from '../../services/reportService';
import { LoadingSpinner } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { formatCurrency, formatDate } from '../../utils';

const TABS = ['Daily', 'Monthly', 'Top Items'];

const ReportsScreen = () => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Daily');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (tab = activeTab) => {
    setLoading(true);
    try {
      let result;
      if (tab === 'Daily') result = await reportService.getDailySales();
      else if (tab === 'Monthly') result = await reportService.getMonthlySales();
      else result = await reportService.getTopSellingItems();
      setData(Array.isArray(result) ? result : []);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to load report', text2: err.message });
      setData([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadData(activeTab);
  }, [activeTab]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData(activeTab);
  };

  const maxValue = data.length > 0
    ? Math.max(...data.map((d) => d.totalAmount || d.totalSales || d.quantity || d.totalQuantity || 1))
    : 1;

  const renderDailyItem = (item, index) => {
    const value = item.totalAmount || item.totalSales || 0;
    const barWidth = Math.max((value / maxValue) * 100, 4);
    return (
      <View key={index} style={styles.reportItem}>
        <View style={styles.reportItemHeader}>
          <View style={styles.reportItemLeft}>
            <View style={styles.reportDot} />
            <Text style={styles.reportDate}>{item.date || item.month || `Day ${index + 1}`}</Text>
          </View>
          <Text style={styles.reportAmount}>{formatCurrency(value)}</Text>
        </View>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${barWidth}%` }]} />
        </View>
        {item.salesCount != null && (
          <Text style={styles.reportMeta}>{item.salesCount} transaction{item.salesCount !== 1 ? 's' : ''}</Text>
        )}
      </View>
    );
  };

  const renderTopItem = (item, index) => {
    const qty = item.totalQuantity || item.quantity || 0;
    const barWidth = Math.max((qty / maxValue) * 100, 4);
    return (
      <View key={index} style={styles.reportItem}>
        <View style={styles.reportItemHeader}>
          <View style={styles.reportItemLeft}>
            <View style={[styles.rankBadge, { backgroundColor: index < 3 ? Colors.warning : Colors.borderLight }]}>
              <Text style={[styles.rankText, { color: index < 3 ? Colors.white : Colors.textSecondary }]}>
                #{index + 1}
              </Text>
            </View>
            <Text style={styles.reportDate}>{item.itemName || item.name || `Item ${item.itemId}`}</Text>
          </View>
          <Text style={styles.reportAmount}>{qty} sold</Text>
        </View>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${barWidth}%`, backgroundColor: Colors.secondary }]} />
        </View>
        {item.totalRevenue != null && (
          <Text style={styles.reportMeta}>Revenue: {formatCurrency(item.totalRevenue)}</Text>
        )}
      </View>
    );
  };

  // Compute summary
  const totalRevenue = data.reduce((s, d) => s + (d.totalAmount || d.totalSales || 0), 0);
  const totalTxn = data.reduce((s, d) => s + (d.salesCount || 0), 0);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reports</Text>
        <Text style={styles.headerSub}>Sales analytics</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <LoadingSpinner message="Loading report..." />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
        >
          {/* Summary cards */}
          {activeTab !== 'Top Items' && (
            <View style={styles.summaryRow}>
              <View style={[styles.summaryCard, { borderLeftColor: Colors.primary }]}>
                <Text style={styles.summaryValue}>{formatCurrency(totalRevenue)}</Text>
                <Text style={styles.summaryLabel}>Total Revenue</Text>
              </View>
              <View style={[styles.summaryCard, { borderLeftColor: Colors.secondary }]}>
                <Text style={styles.summaryValue}>{data.length}</Text>
                <Text style={styles.summaryLabel}>{activeTab === 'Daily' ? 'Days' : 'Months'}</Text>
              </View>
              {totalTxn > 0 && (
                <View style={[styles.summaryCard, { borderLeftColor: Colors.warning }]}>
                  <Text style={styles.summaryValue}>{totalTxn}</Text>
                  <Text style={styles.summaryLabel}>Transactions</Text>
                </View>
              )}
            </View>
          )}

          {data.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="bar-chart-outline" size={52} color={Colors.textLight} />
              <Text style={styles.emptyTitle}>No Data Available</Text>
              <Text style={styles.emptyText}>Report data will appear here once there are sales.</Text>
            </View>
          ) : (
            <View style={styles.chartSection}>
              <Text style={styles.chartTitle}>
                {activeTab === 'Daily' ? 'Daily Sales' : activeTab === 'Monthly' ? 'Monthly Sales' : 'Top Selling Items'}
              </Text>
              {data.map((item, i) =>
                activeTab === 'Top Items' ? renderTopItem(item, i) : renderDailyItem(item, i)
              )}
            </View>
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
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
  },
  headerTitle: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: Colors.white },
  headerSub: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: Radius.full,
    backgroundColor: Colors.borderLight,
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: Fonts.sizes.sm, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.lg },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  summaryValue: { fontSize: Fonts.sizes.lg, fontWeight: '800', color: Colors.textPrimary },
  summaryLabel: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary, marginTop: 2 },
  chartSection: {},
  chartTitle: { fontSize: Fonts.sizes.lg, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.md },
  reportItem: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  reportItemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  reportItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  reportDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginRight: Spacing.sm },
  reportDate: { fontSize: Fonts.sizes.md, fontWeight: '600', color: Colors.textPrimary, flex: 1 },
  reportAmount: { fontSize: Fonts.sizes.md, fontWeight: '800', color: Colors.primary },
  barBg: { height: 8, backgroundColor: Colors.borderLight, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },
  reportMeta: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary, marginTop: Spacing.xs },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  rankText: { fontSize: Fonts.sizes.xs, fontWeight: '800' },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: Fonts.sizes.xl, fontWeight: '700', color: Colors.textPrimary, marginTop: Spacing.lg },
  emptyText: { fontSize: Fonts.sizes.md, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 22 },
});

export default ReportsScreen;
