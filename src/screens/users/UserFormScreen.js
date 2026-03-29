import React, { useState, useEffect } from 'react';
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
import { userService } from '../../services/userService';
import { useShop } from '../../context/ShopContext';
import { AppButton, AppInput } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { validateEmail, validatePhone, validateRequired } from '../../utils';

const ROLES = ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'];

const UserFormScreen = ({ navigation, route }) => {
  const editUser = route.params?.user;
  const isEdit = !!editUser;
  const insets = useSafeAreaInsets();
  const { shopId } = useShop();

  const [form, setForm] = useState({
    name: editUser?.name || '',
    email: editUser?.email || '',
    phone: editUser?.phone || '',
    password: '',
    role: editUser?.role || 'STAFF',
    address: editUser?.address || '',
    city: editUser?.city || '',
    state: editUser?.state || '',
    country: editUser?.country || 'India',
    gender: editUser?.gender || '',
    isActive: editUser?.isActive !== undefined ? editUser.isActive : true,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e = {};
    if (!validateRequired(form.name)) e.name = 'Name is required';
    if (!validateRequired(form.email)) e.email = 'Email is required';
    else if (!validateEmail(form.email)) e.email = 'Invalid email';
    if (form.phone && !validatePhone(form.phone)) e.phone = 'Invalid phone';
    if (!isEdit && !validateRequired(form.password)) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...form,
        createdBy: 1,
        updatedBy: 1,
        isActive: form.isActive,
        createdDate: new Date().toISOString(),
        updatedDate: null,
        nationality: 'Indian',
        dateOfBirth: null,
        profilePictureUrl: null,
      };
      if (isEdit) {
        await userService.updateUser(editUser.id, payload);
        Toast.show({ type: 'success', text1: 'User updated' });
      } else {
        await userService.createUser(payload);
        Toast.show({ type: 'success', text1: 'User created' });
      }
      navigation.goBack();
    } catch (err) {
      Toast.show({ type: 'error', text1: isEdit ? 'Update failed' : 'Create failed', text2: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit User' : 'New User'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppInput label="Full Name *" value={form.name} onChangeText={set('name')} placeholder="Enter full name" icon="person-outline" error={errors.name} />
        <AppInput label="Email *" value={form.email} onChangeText={set('email')} placeholder="email@example.com" keyboardType="email-address" autoCapitalize="none" icon="mail-outline" error={errors.email} />
        <AppInput label="Phone" value={form.phone} onChangeText={set('phone')} placeholder="10-digit mobile" keyboardType="phone-pad" icon="call-outline" error={errors.phone} />
        {!isEdit && (
          <AppInput label="Password *" value={form.password} onChangeText={set('password')} placeholder="Set password" secureTextEntry icon="lock-closed-outline" error={errors.password} />
        )}

        {/* Role selector */}
        <Text style={styles.label}>Role *</Text>
        <View style={styles.roleRow}>
          {ROLES.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.roleChip, form.role === r && styles.roleChipActive]}
              onPress={() => set('role')(r)}
            >
              <Text style={[styles.roleChipText, form.role === r && styles.roleChipTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <AppInput label="Address" value={form.address} onChangeText={set('address')} placeholder="Street address" icon="location-outline" multiline numberOfLines={2} />
        <View style={styles.row}>
          <AppInput label="City" value={form.city} onChangeText={set('city')} placeholder="City" style={styles.half} />
          <AppInput label="State" value={form.state} onChangeText={set('state')} placeholder="State" style={styles.half} />
        </View>
        <AppInput label="Country" value={form.country} onChangeText={set('country')} placeholder="Country" />

        <AppButton title={isEdit ? 'Update User' : 'Create User'} onPress={handleSave} loading={loading} icon={isEdit ? 'save-outline' : 'person-add-outline'} style={styles.btn} />
      </ScrollView>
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
  roleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  roleChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  roleChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  roleChipText: { fontSize: Fonts.sizes.sm, fontWeight: '600', color: Colors.textSecondary },
  roleChipTextActive: { color: Colors.white },
  row: { flexDirection: 'row', gap: Spacing.sm },
  half: { flex: 1 },
  btn: { marginTop: Spacing.md },
});

export default UserFormScreen;
