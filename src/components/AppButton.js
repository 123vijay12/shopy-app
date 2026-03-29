import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius } from '../constants';

const VARIANTS = {
  primary: {
    container: { backgroundColor: Colors.primary },
    text: { color: Colors.white },
    loader: Colors.white,
  },
  secondary: {
    container: { backgroundColor: Colors.secondary },
    text: { color: Colors.white },
    loader: Colors.white,
  },
  outline: {
    container: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary },
    text: { color: Colors.primary },
    loader: Colors.primary,
  },
  danger: {
    container: { backgroundColor: Colors.error },
    text: { color: Colors.white },
    loader: Colors.white,
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    text: { color: Colors.primary },
    loader: Colors.primary,
  },
};

const AppButton = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  fullWidth = true,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const v = VARIANTS[variant] || VARIANTS.primary;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true, speed: 40 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 40 }).start();
  };

  const sizeStyles = {
    sm: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md, borderRadius: Radius.sm },
    md: { paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, borderRadius: Radius.md },
    lg: { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xxl, borderRadius: Radius.lg },
  };

  const textSizes = { sm: Fonts.sizes.sm, md: Fonts.sizes.md, lg: Fonts.sizes.lg };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], width: fullWidth ? '100%' : undefined }}>
      <TouchableOpacity
        style={[
          styles.base,
          sizeStyles[size],
          v.container,
          disabled || loading ? styles.disabled : null,
          style,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={v.loader} size="small" />
        ) : (
          <View style={styles.content}>
            {icon && iconPosition === 'left' && (
              <Ionicons name={icon} size={textSizes[size] + 2} color={v.text.color} style={styles.iconLeft} />
            )}
            <Text style={[styles.label, { fontSize: textSizes[size] }, v.text, textStyle]}>
              {title}
            </Text>
            {icon && iconPosition === 'right' && (
              <Ionicons name={icon} size={textSizes[size] + 2} color={v.text.color} style={styles.iconRight} />
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  disabled: {
    opacity: 0.55,
  },
  iconLeft: { marginRight: 6 },
  iconRight: { marginLeft: 6 },
});

export default AppButton;
