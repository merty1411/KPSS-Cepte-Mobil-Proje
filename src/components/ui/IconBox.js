import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../../theme';

/** Yumuşak zeminli kare ikon kutusu. Liste öğeleri ve kartlarda kullanılır. */
export default function IconBox({
  name,
  color = colors.primary,
  backgroundColor = colors.primarySoft,
  size = 40,
  iconSize,
  style,
}) {
  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, backgroundColor, borderRadius: size >= 48 ? radius.lg : radius.md },
        style,
      ]}
    >
      <Ionicons name={name} size={iconSize ?? Math.round(size * 0.5)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
