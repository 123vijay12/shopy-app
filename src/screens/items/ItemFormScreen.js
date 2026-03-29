import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { itemService } from '../../services/itemService';
import { useShop } from '../../context/ShopContext';
import { AppButton, AppInput, IconPickerModal } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { getIconName, validateRequired } from '../../utils';

const STATUSES = ['active', 'inactive'];

const ItemFormScreen = ({ navigation, route }) => {
  const editItem = route.params?.item;
  const isEdit = !!editItem;
  const insets = useSafeAreaInsets();
  const { shopId } = useShop();

  const [form, setForm] = useState({
    name: editItem?.name || '',
    price: editItem?.price ? String(editItem.price) : '',
    stock: editItem?.stock ? String(editItem.stock) : '',
    status: editItem?.status || 'active',
    icon: editItem?.icon || 'cube',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [iconPickerVisible, setIconPickerVisible] = useState(false);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e = {};
    if (!validateRequired(form.name)) e.name = 'Name is required';
    if (!validateRequired(form.price)) e.price = 'Price is required';
    else if (isNaN(Number(form.price)) || Number(form.price) < 0) e.price = 'Invalid price';
    if (form.stock && (isNaN(Number(form.stock)) || Number(form.stock) < 0)) e.stock = 'Invalid stock';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
  console.log("🔹 handleSave triggered");

  if (!validate()) {
    console.log("❌ Validation failed", form);
    return;
  }

  setLoading(true);

  try {
    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock) || 0,
      status: form.status,
      icon: form.icon,
      shopId: shopId,
    };

    console.log("📤 Payload being sent:", payload);

    if (isEdit) {
      console.log(`✏️ Updating item with ID: ${editItem?.id}`);

      const response = await itemService.updateItem(editItem.id, payload);

      console.log("✅ Update response:", response);

      Toast.show({
        type: 'success',
        text1: 'Item updated',
      });

    } else {
      console.log("➕ Creating new item");

      const response = await itemService.createItem(payload);

      console.log("✅ Create response:", response);

      Toast.show({
        type: 'success',
        text1: 'Item created',
      });
    }

    console.log("🔙 Navigating back");
    navigation.goBack();

  } catch (err) {
    console.log("❌ API Error:", err);
    console.log("❌ Error message:", err?.message);
    console.log("❌ Full error object:", JSON.stringify(err, null, 2));

    Toast.show({
      type: 'error',
      text1: isEdit ? 'Update failed' : 'Create failed',
      text2: err.message,
    });

  } finally {
    console.log("⏳ Loading finished");
    setLoading(false);
  }
};

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Item' : 'New Item'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Icon picker area */}
        <Text style={styles.label}>Item Icon *</Text>
        <TouchableOpacity style={styles.iconPickerBtn} onPress={() => setIconPickerVisible(true)}>
          <View style={styles.iconPreview}>
            <Ionicons name={getIconName(form.icon)} size={32} color={Colors.primary} />
          </View>
          <View style={styles.iconPickerInfo}>
            <Text style={styles.iconPickerLabel}>Selected: {form.icon}</Text>
            <Text style={styles.iconPickerHint}>Tap to change icon</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
        </TouchableOpacity>

        <AppInput
          label="Item Name *"
          value={form.name}
          onChangeText={set('name')}
          placeholder="e.g. Milk, Rice, Oil"
          icon="cube-outline"
          error={errors.name}
        />

        <View style={styles.row}>
          <AppInput
            label="Price (₹) *"
            value={form.price}
            onChangeText={set('price')}
            placeholder="0.00"
            keyboardType="numeric"
            icon="pricetag-outline"
            error={errors.price}
            style={styles.half}
          />
          <AppInput
            label="Stock"
            value={form.stock}
            onChangeText={set('stock')}
            placeholder="0"
            keyboardType="numeric"
            icon="layers-outline"
            error={errors.stock}
            style={styles.half}
          />
        </View>

        {/* Status selector */}
        <Text style={styles.label}>Status *</Text>
        <View style={styles.statusRow}>
          {STATUSES.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.statusChip, form.status === s && (s === 'active' ? styles.activeChip : styles.inactiveChip)]}
              onPress={() => set('status')(s)}
            >
              <Ionicons
                name={s === 'active' ? 'checkmark-circle' : 'close-circle'}
                size={16}
                color={form.status === s ? Colors.white : Colors.textSecondary}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.statusChipText, form.status === s && styles.statusChipTextActive]}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <AppButton
          title={isEdit ? 'Update Item' : 'Create Item'}
          onPress={handleSave}
          loading={loading}
          icon={isEdit ? 'save-outline' : 'add-circle-outline'}
          style={styles.btn}
        />
      </ScrollView>

      <IconPickerModal
        visible={iconPickerVisible}
        selectedIcon={form.icon}
        onSelect={(iconName) => { set('icon')(iconName); setIconPickerVisible(false); }}
        onClose={() => setIconPickerVisible(false)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: Fonts.sizes.xl, fontWeight: '700', color: Colors.white, textAlign: 'center' },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: 40 },
  label: { fontSize: Fonts.sizes.sm, fontWeight: '600', color: Colors.textPrimary, marginBottom: Spacing.sm },
  iconPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  iconPreview: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  iconPickerInfo: { flex: 1 },
  iconPickerLabel: { fontSize: Fonts.sizes.md, fontWeight: '600', color: Colors.textPrimary },
  iconPickerHint: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  row: { flexDirection: 'row', gap: Spacing.sm },
  half: { flex: 1 },
  statusRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  activeChip: { backgroundColor: Colors.secondary, borderColor: Colors.secondary },
  inactiveChip: { backgroundColor: Colors.error, borderColor: Colors.error },
  statusChipText: { fontSize: Fonts.sizes.sm, fontWeight: '600', color: Colors.textSecondary },
  statusChipTextActive: { color: Colors.white },
  btn: { marginTop: Spacing.md },
});

export default ItemFormScreen;
