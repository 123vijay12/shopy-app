import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Fonts } from '../constants';

const Badge = ({ count, color = Colors.error, size = 20 }) => {
  if (!count || count === 0) return null;
  return (
    <View style={[styles.badge, { backgroundColor: color, minWidth: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: size < 20 ? 9 : 11 }]}>
        {count > 99 ? '99+' : count}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  text: {
    color: Colors.white,
    fontWeight: '700',
  },
});

export default Badge;
