import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';
import { AppButton, AppInput } from '../../components';
import { Colors, Fonts, Spacing, Radius } from '../../constants';
import { validateEmail } from '../../utils';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { loadShops } = useShop();

  const validate = () => {
    let valid = true;
    if (!email.trim()) {
      setEmailError('Email is required');
      valid = false;
    } else if (!validateEmail(email.trim())) {
      setEmailError('Enter a valid email');
      valid = false;
    } else {
      setEmailError('');
    }
    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    if (!password.trim()) {
      Toast.show({ type: 'error', text1: 'Password is required' });
      return;
    }

    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      // Check if shop exists
      const existingShop = await loadShops();
      if (!existingShop) {
        navigation.replace('CreateShop');
      } else {
        navigation.replace('Main');
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Login Failed', text2: err.message });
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
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero section */}
        <View style={styles.hero}>
          <View style={styles.logoWrap}>
            <Text style={styles.logoIcon}>🛒</Text>
          </View>
          <Text style={styles.appName}>Shopy</Text>
          <Text style={styles.tagline}>Smart Shop Management</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome Back</Text>
          <Text style={styles.cardSubtitle}>Sign in to continue</Text>

          <AppInput
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            icon="mail-outline"
            error={emailError}
            style={styles.inputSpacing}
          />

          <AppInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            icon="lock-closed-outline"
            style={styles.inputSpacing}
          />

          <AppButton
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            icon="log-in-outline"
            iconPosition="right"
            style={styles.loginBtn}
          />
        </View>

        <Text style={styles.footer}>Shopy © 2026</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.primary },
  scroll: { flexGrow: 1 },
  hero: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoWrap: {
    width: 88,
    height: 88,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logoIcon: { fontSize: 44 },
  appName: {
    fontSize: Fonts.sizes.xxxl,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: Fonts.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    flex: 1,
    padding: Spacing.xxl,
    paddingTop: Spacing.xxxl,
  },
  cardTitle: {
    fontSize: Fonts.sizes.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: Fonts.sizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
  },
  inputSpacing: { marginBottom: Spacing.lg },
  loginBtn: { marginTop: Spacing.md },
  footer: {
    textAlign: 'center',
    color: Colors.textLight,
    fontSize: Fonts.sizes.xs,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
  },
});

export default LoginScreen;
