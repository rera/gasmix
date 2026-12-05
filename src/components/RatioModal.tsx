import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { font } from '../fonts';
import { formatAmount, oilAmount, parseDecimal, sanitizeDecimal, unitCopy, type UnitSystem } from '../mix';
import type { Palette } from '../theme';

type Props = {
  visible: boolean;
  initialValue: string;
  units: UnitSystem;
  colors: Palette;
  onCancel: () => void;
  onConfirm: (value: string) => void;
};

export function RatioModal({ visible, initialValue, units, colors, onCancel, onConfirm }: Props) {
  const [draft, setDraft] = useState(initialValue === '' ? '25' : initialValue);

  const parsed = parseDecimal(draft);
  const valid = parsed != null && parsed > 0;
  const perUnit = valid && parsed != null ? oilAmount(1, parsed, units) : null;
  const copy = unitCopy(units);

  function confirm() {
    if (!valid) {
      return;
    }
    onConfirm(sanitizeDecimal(draft));
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.scrim, { backgroundColor: colors.modalScrim }]}>
        <Pressable accessibilityLabel="Dismiss custom ratio" onPress={onCancel} style={StyleSheet.absoluteFill} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          pointerEvents="box-none"
          style={styles.wrap}
        >
          <View style={[styles.card, { backgroundColor: colors.modal, borderColor: colors.chipBorder }]}>
            <Text style={[styles.title, { color: colors.text, fontFamily: font.extra }]}>Custom ratio</Text>
            <Text style={[styles.body, { color: colors.text, fontFamily: font.medium }]}>
              Parts of fuel for each part of oil.
            </Text>
            <View style={styles.ratioRow}>
              <TextInput
                accessibilityLabel="Custom mixture ratio"
                testID="custom-ratio-input"
                value={draft}
                onChangeText={(text) => setDraft(sanitizeDecimal(text))}
                keyboardType="decimal-pad"
                inputMode="decimal"
                selectTextOnFocus
                autoFocus
                maxFontSizeMultiplier={1.4}
                placeholder="25"
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.accent}
                underlineColorAndroid="transparent"
                onSubmitEditing={confirm}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.chip,
                    borderColor: colors.chipBorder,
                    fontFamily: font.extra,
                  },
                ]}
              />
              <Text style={[styles.suffix, { color: colors.text, fontFamily: font.extra }]}>: 1</Text>
            </View>
            <Text style={[styles.preview, { color: colors.text, fontFamily: font.medium }]}>
              {perUnit == null
                ? 'Enter a ratio greater than zero.'
                : `1 ${copy.fuelSingular} needs ${formatAmount(perUnit)} ${copy.oilSymbol} of oil.`}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !valid }}
              testID="custom-ratio-done"
              disabled={!valid}
              onPress={confirm}
              style={({ pressed }) => [
                styles.done,
                { backgroundColor: colors.accent, opacity: !valid ? 0.4 : pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={[styles.doneLabel, { color: colors.onAccent, fontFamily: font.extra }]}>Done</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}>
              <Text style={[styles.cancelLabel, { color: colors.text, fontFamily: font.bold }]}>Cancel</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  wrap: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  card: {
    borderRadius: 18,
    borderWidth: 2,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
  },
  ratioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
  },
  input: {
    flex: 1,
    fontSize: 32,
    textAlign: 'center',
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  suffix: {
    fontSize: 28,
  },
  preview: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12,
    minHeight: 22,
  },
  done: {
    marginTop: 16,
    borderRadius: 12,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneLabel: {
    fontSize: 18,
  },
  cancel: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLabel: {
    fontSize: 16,
  },
});
