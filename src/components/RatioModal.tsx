import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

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
  const [draft, setDraft] = useState(initialValue);

  useEffect(() => {
    if (visible) {
      setDraft(initialValue === '' ? '25' : initialValue);
    }
  }, [visible, initialValue]);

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
        <Pressable
          accessibilityLabel="Dismiss custom ratio"
          onPress={onCancel}
          style={StyleSheet.absoluteFill}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          pointerEvents="box-none"
          style={styles.wrap}
        >
          <View style={[styles.card, { backgroundColor: colors.modalCard }]}>
            <Text style={[styles.title, { color: colors.modalTitle }]}>Custom ratio</Text>
            <Text style={[styles.body, { color: colors.modalBody }]}>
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
                selectionColor={colors.button}
                underlineColorAndroid="transparent"
                onSubmitEditing={confirm}
                style={[
                  styles.input,
                  {
                    color: colors.fieldText,
                    backgroundColor: colors.fieldBackground,
                    borderColor: colors.fieldBorder,
                  },
                ]}
              />
              <Text style={[styles.suffix, { color: colors.modalTitle }]}>: 1</Text>
            </View>
            <Text style={[styles.preview, { color: colors.modalBody }]}>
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
                { backgroundColor: colors.button, opacity: !valid ? 0.4 : pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={[styles.doneLabel, { color: colors.buttonText }]}>Done</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}>
              <Text style={[styles.cancelLabel, { color: colors.modalBody }]}>Cancel</Text>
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
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 6,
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
    fontWeight: '500',
    textAlign: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  suffix: {
    fontSize: 28,
    fontWeight: '500',
  },
  preview: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    minHeight: 20,
  },
  done: {
    marginTop: 16,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneLabel: {
    fontSize: 17,
    fontWeight: '600',
  },
  cancel: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLabel: {
    fontSize: 16,
  },
});
