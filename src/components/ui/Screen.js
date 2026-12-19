import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, layout } from '../../theme';

/**
 * Ekran sarmalayıcısı: güvenli alan, arka plan, kaydırma ve klavye davranışı.
 * İçerik geniş ekranlarda `layout.maxContentWidth` ile ortalanır.
 *
 * @param {boolean} scroll      İçerik kaydırılabilir mi (varsayılan: true)
 * @param {boolean} keyboard    Klavye açıldığında içeriği yukarı it (form ekranları)
 * @param {Array}   edges       SafeArea kenarları. Tab/stack başlığı olan ekranlarda üst kenar gerekmez.
 */
export default function Screen({
  children,
  scroll = true,
  keyboard = false,
  edges = ['top', 'left', 'right'],
  backgroundColor = colors.background,
  contentStyle,
  footer,
}) {
  const inner = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.constrained}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.staticContent, contentStyle]}>
      <View style={[styles.constrained, styles.flex]}>{children}</View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor }]} edges={edges}>
      {keyboard ? (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {inner}
          {footer}
        </KeyboardAvoidingView>
      ) : (
        <>
          {inner}
          {footer}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.lg,
    paddingBottom: spacing.huge,
  },
  staticContent: {
    flex: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.lg,
  },
  constrained: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
});
