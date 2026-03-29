import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { AppButton, AppInput } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { validatePhone, validateRequired } from '../../utils';

const CreateShopScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { createShop } = useShop();

  const validate = () => {
    const e = {};
    if (!validateRequired(name)) e.name = 'Shop name is required';
    if (!validateRequired(address)) e.address = 'Address is required';
    if (phone && !validatePhone(phone)) e.phone = 'Enter a valid 10-digit phone number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await createShop({ name: name.trim(), address: address.trim(), phone: phone.trim() });
      Toast.show({ type: 'success', text1: 'Shop Created!', text2: `${name} is ready.` });
      navigation.replace('Main');
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to create shop', text2: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      <View style={styles.hero}>
        <View style={styles.iconWrap}>
          <Ionicons name="storefront" size={48} color={Colors.white} />
        </View>
        <Text style={styles.heroTitle}>Create Your Shop</Text>
        <Text style={styles.heroSub}>Set up your shop to get started</Text>
      </View>
      <ScrollView style={styles.form} contentContainerStyle={{ padding: Spacing.xxl }}>
        <AppInput
          label="Shop Name *"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Vijay General Store"
          icon="storefront-outline"
          error={errors.name}
        />
        <AppInput
          label="Address *"
          value={address}
          onChangeText={setAddress}
          placeholder="Shop address"
          icon="location-outline"
          error={errors.address}
          multiline
          numberOfLines={2}
        />
        <AppInput
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          placeholder="10-digit mobile number"
          keyboardType="phone-pad"
          icon="call-outline"
          error={errors.phone}
        />
        <AppButton
          title="Create Shop"
          onPress={handleCreate}
          loading={loading}
          icon="checkmark-circle-outline"
          style={styles.btn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.primary },
  hero: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    paddingHorizontal: Spacing.xxl,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: Radius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  heroTitle: {
    fontSize: Fonts.sizes.xxl,
    fontWeight: '800',
    color: Colors.white,
    textAlign: 'center',
  },
  heroSub: {
    fontSize: Fonts.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 6,
  },
  form: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    flex: 1,
  },
  btn: { marginTop: Spacing.md },
});

export default CreateShopScreen;
