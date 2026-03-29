import React from 'react';
import { Modal, View, FlatList, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ICON_OPTIONS } from '../utils/iconMap';
import { Colors, Fonts, Spacing, Radius } from '../constants';

const IconPickerModal = ({ visible, onSelect, onClose, selectedIcon }) => {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Choose an Icon</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={ICON_OPTIONS}
            keyExtractor={(item) => item.name}
            numColumns={5}
            contentContainerStyle={styles.grid}
            renderItem={({ item }) => {
              const selected = selectedIcon === item.name;
              return (
                <TouchableOpacity
                  style={[styles.iconItem, selected && styles.iconItemSelected]}
                  onPress={() => onSelect(item.name)}
                >
                  <Ionicons
                    name={item.name}
                    size={26}
                    color={selected ? Colors.white : Colors.textPrimary}
                  />
                  <Text style={[styles.iconLabel, selected && styles.iconLabelSelected]} numberOfLines={1}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '75%',
    paddingBottom: Spacing.xxxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  title: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeBtn: { padding: Spacing.xs },
  grid: { padding: Spacing.md },
  iconItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.borderLight,
    minWidth: 58,
  },
  iconItemSelected: {
    backgroundColor: Colors.primary,
  },
  iconLabel: {
    fontSize: 9,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  iconLabelSelected: {
    color: Colors.white,
  },
});

export default IconPickerModal;
