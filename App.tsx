import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Inter_800ExtraBold } from '@expo-google-fonts/inter/800ExtraBold';
import { Inter_900Black } from '@expo-google-fonts/inter/900Black';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { PumpMark } from './src/components/PumpMark';
import { RatioModal } from './src/components/RatioModal';
import { font } from './src/fonts';
import {
  customChipLabel,
  alternateOilLabel,
  formatAmount,
  oilAmount,
  oilToAdd,
  ratioFor,
  ratioLabel,
  sanitizeDecimal,
  stepFuelAmount,
  unitCopy,
  type RatioChoice,
  type UnitSystem,
} from './src/mix';
import {
  MAX_FUEL_SEGMENTS,
  addSavedSize,
  canAddFuelSize,
  fuelSegments,
  fuelSizeLabel,
  isDefaultFuelSize,
  matchingFuelSize,
  removeSavedSize,
  sameAmount,
} from './src/sizes';
import { defaultPreferences, type Preferences } from './src/preferences';
import { loadPreferences, savePreferences } from './src/storage';
import { darkPalette, lightPalette, type Palette } from './src/theme';

const RATIO_OPTIONS: { value: RatioChoice; label: string }[] = [
  { value: '16', label: '16:1' },
  { value: '24', label: '24:1' },
  { value: '32', label: '32:1' },
  { value: '40', label: '40:1' },
  { value: '50', label: '50:1' },
  { value: 'custom', label: 'Custom' },
];

const WIDE_WIDTH = 768;

type CalculatorProps = {
  colors: Palette;
  prefs: Preferences;
  oilText: string;
  alternate: string | null;
  caption: string;
  ratioValue: RatioChoice;
  wide: boolean;
  onFuel: (value: string) => void;
  onStep: (direction: 1 | -1) => void;
  onRatio: (value: RatioChoice) => void;
  onUnits: (value: UnitSystem) => void;
  onSaveSize: () => void;
  onAskRemove: (amount: number) => void;
};

function useStoredPreferences(): {
  prefs: Preferences;
  setPrefs: (prefs: Preferences) => void;
  ready: boolean;
} {
  const [prefs, setPrefs] = useState<Preferences>(defaultPreferences);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadPreferences().then((stored) => {
      if (!active) {
        return;
      }
      setPrefs(stored);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    savePreferences(prefs);
  }, [prefs, ready]);

  return { prefs, setPrefs, ready };
}

function mixCaption(choice: RatioChoice, customRatio: string, units: UnitSystem): string {
  const ratio = ratioFor(choice, customRatio);
  const perUnit = ratio == null ? null : oilAmount(1, ratio, units);
  if (ratio == null || perUnit == null) {
    return 'Set a ratio greater than zero';
  }
  const copy = unitCopy(units);
  return `${ratioLabel(choice, customRatio)} mix · ${formatAmount(perUnit)} ${copy.oilSymbol} per ${copy.fuelSingular}`;
}

export default function App() {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? darkPalette : lightPalette;
  const { width, height } = useWindowDimensions();
  const wide = width >= WIDE_WIDTH;
  const { prefs, setPrefs, ready } = useStoredPreferences();
  const [customOpen, setCustomOpen] = useState(false);
  const [customSession, setCustomSession] = useState(0);
  const [pendingRemove, setPendingRemove] = useState<number | null>(null);
  const [fontsLoaded, fontError] = useFonts({
    Inter_500Medium,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
  });

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }
    const style = document.createElement('style');
    style.textContent = 'input, textarea { outline: none !important; box-shadow: none !important; }';
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, []);

  const oil = oilToAdd(prefs.fuel, prefs.ratioChoice, prefs.customRatio, prefs.unitSystem);
  const oilText = oil == null ? '—' : formatAmount(oil);
  const alternate = alternateOilLabel(oil, prefs.unitSystem);
  const caption = mixCaption(prefs.ratioChoice, prefs.customRatio, prefs.unitSystem);
  const showUi = ready && (fontsLoaded || fontError != null);

  function onFuel(value: string) {
    setPrefs({ ...prefs, fuel: sanitizeDecimal(value) });
  }

  function onUnits(unitSystem: UnitSystem) {
    setPrefs({ ...prefs, unitSystem });
  }

  function onRatio(choice: RatioChoice) {
    if (choice === 'custom') {
      setCustomSession((session) => session + 1);
      setCustomOpen(true);
      return;
    }
    setPrefs({ ...prefs, ratioChoice: choice });
  }

  function onSaveSize() {
    setPrefs({
      ...prefs,
      savedSizes: {
        ...prefs.savedSizes,
        [prefs.unitSystem]: addSavedSize(prefs.unitSystem, prefs.savedSizes[prefs.unitSystem], prefs.fuel),
      },
    });
  }

  function confirmRemove() {
    if (pendingRemove == null) {
      return;
    }
    const units = prefs.unitSystem;
    setPrefs({
      ...prefs,
      savedSizes: {
        ...prefs.savedSizes,
        [units]: removeSavedSize(units, prefs.savedSizes[units], pendingRemove),
      },
    });
    setPendingRemove(null);
  }

  const calculator: CalculatorProps = {
    colors,
    prefs,
    oilText,
    alternate,
    caption,
    ratioValue: customOpen ? 'custom' : prefs.ratioChoice,
    wide,
    onFuel,
    onStep: (direction) => onFuel(stepFuelAmount(prefs.fuel, direction)),
    onRatio,
    onUnits,
    onSaveSize,
    onAskRemove: setPendingRemove,
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {showUi ? (
          <SafeAreaView style={styles.root} edges={['top', 'right', 'bottom', 'left']}>
            {wide ? <WideLayout {...calculator} short={height < 560} /> : <PhoneLayout {...calculator} />}
          </SafeAreaView>
        ) : null}
        <RatioModal
          key={customSession}
          visible={customOpen && showUi}
          initialValue={prefs.customRatio}
          units={prefs.unitSystem}
          colors={colors}
          onCancel={() => setCustomOpen(false)}
          onConfirm={(customRatio) => {
            setPrefs({ ...prefs, ratioChoice: 'custom', customRatio });
            setCustomOpen(false);
          }}
        />
        <RemoveSizeSheet
          amount={showUi ? pendingRemove : null}
          units={prefs.unitSystem}
          colors={colors}
          onCancel={() => setPendingRemove(null)}
          onConfirm={confirmRemove}
        />
      </View>
    </SafeAreaProvider>
  );
}

function PhoneLayout(props: CalculatorProps) {
  const { colors } = props;
  return (
    <View style={styles.phone}>
      <Header colors={colors} />
      <View style={styles.phoneResult}>
        <Result {...props} numberSize={104} />
      </View>
      <Controls {...props} />
    </View>
  );
}

function WideLayout({ short, ...props }: CalculatorProps & { short: boolean }) {
  const { colors } = props;
  return (
    <View style={styles.wide}>
      <View style={styles.wideHeader}>
        <Header colors={colors} />
      </View>
      <ScrollView contentContainerStyle={styles.wideScroll} keyboardShouldPersistTaps="handled">
        <View style={styles.wideRow}>
          <View style={styles.wideResult}>
            <Result {...props} numberSize={short ? 88 : 136} />
          </View>
          <View style={styles.wideControls}>
            <Controls {...props} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Header({ colors }: { colors: Palette }) {
  return (
    <View style={styles.header} accessibilityRole="header">
      <PumpMark size={26} color={colors.accent} />
      <Text style={[styles.wordmark, { color: colors.text, fontFamily: font.extra }]}>GASMIX</Text>
    </View>
  );
}

function Result({
  colors,
  prefs,
  oilText,
  alternate,
  caption,
  numberSize,
}: CalculatorProps & { numberSize: number }) {
  const copy = unitCopy(prefs.unitSystem);
  const spoken =
    oilText === '—'
      ? `Oil to add, none yet, ${copy.oil}`
      : `Oil to add, ${oilText} ${copy.oil}${alternate ? `, ${alternate}` : ''}`;
  return (
    <View>
      <Text style={[styles.kicker, { color: colors.accent, fontFamily: font.bold }]}>OIL TO ADD</Text>
      <Text
        testID="oil-value"
        accessibilityLabel={spoken}
        maxFontSizeMultiplier={1.25}
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          styles.oilValue,
          { color: colors.text, fontFamily: font.black, fontSize: numberSize, lineHeight: numberSize + 6 },
        ]}
      >
        {oilText}
      </Text>
      <View style={styles.unitRow}>
        <Text style={[styles.oilUnit, { color: colors.accent, fontFamily: font.extra }]}>{copy.oil}</Text>
        {alternate ? (
          <Text
            testID="oil-alternate"
            style={[styles.oilAlt, { color: colors.muted, fontFamily: font.medium }]}
          >
            {alternate}
          </Text>
        ) : null}
      </View>
      <Text style={[styles.caption, { color: colors.text, fontFamily: font.medium }]}>{caption}</Text>
    </View>
  );
}

function Controls({
  colors,
  prefs,
  ratioValue,
  onFuel,
  onStep,
  onRatio,
  onUnits,
  onSaveSize,
  onAskRemove,
}: CalculatorProps) {
  const copy = unitCopy(prefs.unitSystem);
  const rows = [RATIO_OPTIONS.slice(0, 3), RATIO_OPTIONS.slice(3)];

  return (
    <View style={styles.controls}>
      <View style={[styles.fuelCard, { backgroundColor: colors.card }]}>
        <View style={styles.fuelHead}>
          <Text style={[styles.fuelLabel, { color: colors.text, fontFamily: font.bold }]}>FUEL</Text>
          <UnitToggle colors={colors} value={prefs.unitSystem} onChange={onUnits} />
        </View>
        <View style={styles.stepperRow}>
          <StepButton colors={colors} label="Decrease fuel" testID="fuel-decrement" onPress={() => onStep(-1)}>
            −
          </StepButton>
          <View style={styles.fuelReadout}>
            <TextInput
              accessibilityLabel={`Fuel amount in ${copy.fuel}`}
              testID="fuel-input"
              value={prefs.fuel}
              onChangeText={onFuel}
              keyboardType="decimal-pad"
              inputMode="decimal"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.accent}
              underlineColorAndroid="transparent"
              maxFontSizeMultiplier={1.3}
              style={[styles.fuelInput, { color: colors.text, fontFamily: font.black }]}
            />
            <Text style={[styles.fuelUnit, { color: colors.text, fontFamily: font.bold }]}>{copy.fuel}</Text>
          </View>
          <StepButton colors={colors} label="Increase fuel" testID="fuel-increment" onPress={() => onStep(1)}>
            +
          </StepButton>
        </View>
        <SizeBar colors={colors} prefs={prefs} onFuel={onFuel} onSaveSize={onSaveSize} onAskRemove={onAskRemove} />
      </View>
      <View style={styles.ratioGrid} accessibilityRole="radiogroup" accessibilityLabel="Mixture ratio">
        {rows.map((row) => (
          <View key={row.map((option) => option.value).join('-')} style={styles.ratioRow}>
            {row.map((option) => {
              const selected = option.value === ratioValue;
              const label =
                option.value === 'custom' ? customChipLabel(prefs.ratioChoice, prefs.customRatio) : option.label;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ selected }}
                  testID={`ratio-${option.value}`}
                  onPress={() => onRatio(option.value)}
                  style={({ pressed }) => [
                    styles.chip,
                    {
                      backgroundColor: selected ? colors.accent : colors.chip,
                      borderColor: selected ? colors.accent : colors.chipBorder,
                      opacity: pressed ? 0.82 : 1,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.5}
                    ellipsizeMode="tail"
                    maxFontSizeMultiplier={1.8}
                    style={[
                      styles.chipLabel,
                      {
                        color: selected ? colors.onAccent : colors.chipText,
                        fontFamily: font.bold,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

function SizeBar({
  colors,
  prefs,
  onFuel,
  onSaveSize,
  onAskRemove,
}: Pick<CalculatorProps, 'colors' | 'prefs' | 'onFuel' | 'onSaveSize' | 'onAskRemove'>) {
  const units = prefs.unitSystem;
  const saved = prefs.savedSizes[units];
  const segments = fuelSegments(units, saved);
  const matched = matchingFuelSize(prefs.fuel, segments);
  const full = segments.length >= MAX_FUEL_SEGMENTS;
  const canAdd = canAddFuelSize(units, saved, prefs.fuel);
  const lastSelected = matched != null && sameAmount(segments[segments.length - 1], matched);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Can sizes"
      style={[styles.segmentBar, { backgroundColor: colors.segment, borderColor: colors.chipBorder }]}
    >
      {segments.map((size, index) => {
        const selected = matched != null && sameAmount(size, matched);
        const prevSelected = index > 0 && matched != null && sameAmount(segments[index - 1], matched);
        const savedSize = !isDefaultFuelSize(units, size);
        const label = formatAmount(size);
        return (
          <View key={label} style={styles.segmentSlot}>
            {index > 0 && !selected && !prevSelected ? (
              <View style={[styles.segmentDivider, { backgroundColor: colors.text }]} />
            ) : null}
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={fuelSizeLabel(size, units)}
              accessibilityHint={savedSize ? 'Long press to remove' : undefined}
              accessibilityState={{ selected, checked: selected }}
              aria-checked={selected}
              testID={`fuel-size-${label}`}
              onPress={() => onFuel(label)}
              onLongPress={savedSize ? () => onAskRemove(size) : undefined}
              delayLongPress={400}
              style={({ pressed }) => [
                styles.segment,
                {
                  backgroundColor: selected ? colors.segmentSelected : 'transparent',
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                maxFontSizeMultiplier={1.4}
                style={[
                  styles.segmentLabel,
                  {
                    color: selected ? colors.onSegmentSelected : colors.text,
                    fontFamily: font.bold,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          </View>
        );
      })}
      {full ? null : (
        <View style={styles.segmentAddSlot}>
          {lastSelected ? null : <View style={[styles.segmentDivider, { backgroundColor: colors.text }]} />}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save fuel amount"
            accessibilityState={{ disabled: !canAdd }}
            testID="fuel-size-add"
            disabled={!canAdd}
            onPress={onSaveSize}
            style={({ pressed }) => [styles.segmentAdd, { opacity: !canAdd ? 0.35 : pressed ? 0.82 : 1 }]}
          >
            <Text style={[styles.segmentAddLabel, { color: colors.text, fontFamily: font.bold }]}>+</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function RemoveSizeSheet({
  amount,
  units,
  colors,
  onCancel,
  onConfirm,
}: {
  amount: number | null;
  units: UnitSystem;
  colors: Palette;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const label = amount == null ? '' : fuelSizeLabel(amount, units);
  return (
    <Modal visible={amount != null} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.scrim, { backgroundColor: colors.modalScrim }]}>
        <Pressable accessibilityLabel="Dismiss" onPress={onCancel} style={StyleSheet.absoluteFill} />
        <View style={[styles.sheet, { backgroundColor: colors.modal, borderColor: colors.chipBorder }]}>
          <Text style={[styles.sheetTitle, { color: colors.text, fontFamily: font.extra }]}>Remove {label}?</Text>
          <Text style={[styles.sheetBody, { color: colors.text, fontFamily: font.medium }]}>
            This saved can size will be removed.
          </Text>
          <Pressable
            accessibilityRole="button"
            testID="remove-size-confirm"
            onPress={onConfirm}
            style={({ pressed }) => [styles.sheetRemove, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={[styles.sheetRemoveLabel, { color: colors.onAccent, fontFamily: font.extra }]}>Remove</Text>
          </Pressable>
          <Pressable accessibilityRole="button" testID="remove-size-cancel" onPress={onCancel} style={styles.sheetCancel}>
            <Text style={[styles.sheetCancelLabel, { color: colors.text, fontFamily: font.bold }]}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function StepButton({
  colors,
  label,
  testID,
  onPress,
  children,
}: {
  colors: Palette;
  label: string;
  testID: string;
  onPress: () => void;
  children: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.stepper, { backgroundColor: colors.stepper, opacity: pressed ? 0.82 : 1 }]}
    >
      <Text style={[styles.stepperGlyph, { color: colors.onStepper, fontFamily: font.bold }]}>{children}</Text>
    </Pressable>
  );
}

function UnitToggle({
  colors,
  value,
  onChange,
}: {
  colors: Palette;
  value: UnitSystem;
  onChange: (value: UnitSystem) => void;
}) {
  const options: { value: UnitSystem; label: string }[] = [
    { value: 'us', label: 'US' },
    { value: 'metric', label: 'METRIC' },
  ];
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Measurements"
      style={[styles.units, { borderColor: colors.chipBorder }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            testID={option.value === 'us' ? 'unit-us' : 'unit-metric'}
            onPress={() => onChange(option.value)}
            style={[
              styles.unit,
              {
                backgroundColor: selected ? colors.unitSelected : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.unitLabel,
                {
                  color: selected ? colors.onUnitSelected : colors.text,
                  fontFamily: font.bold,
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  phone: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  phoneResult: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 28,
  },
  wide: {
    flex: 1,
  },
  wideHeader: {
    paddingHorizontal: 40,
  },
  wideScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 28,
  },
  wideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 36,
  },
  wideResult: {
    flex: 1.15,
  },
  wideControls: {
    flex: 1,
    maxWidth: 480,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 8,
  },
  wordmark: {
    fontSize: 18,
    letterSpacing: 2.4,
  },
  kicker: {
    fontSize: 18,
    letterSpacing: 1.4,
  },
  oilValue: {
    letterSpacing: -3,
    marginTop: 4,
  },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
    marginTop: 2,
  },
  oilUnit: {
    fontSize: 26,
    letterSpacing: 0.2,
  },
  oilAlt: {
    fontSize: 16,
    letterSpacing: 0,
  },
  caption: {
    fontSize: 16,
    lineHeight: 22,
    marginTop: 12,
  },
  controls: {
    gap: 14,
  },
  fuelCard: {
    borderRadius: 20,
    paddingTop: 14,
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 12,
  },
  fuelHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fuelLabel: {
    fontSize: 13,
    letterSpacing: 1.8,
  },
  units: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderRadius: 6,
    overflow: 'hidden',
  },
  unit: {
    minWidth: 72,
    minHeight: 40,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitLabel: {
    fontSize: 13,
    letterSpacing: 0.8,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepper: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperGlyph: {
    fontSize: 34,
    lineHeight: 38,
  },
  fuelReadout: {
    flex: 1,
    alignItems: 'center',
  },
  fuelInput: {
    fontSize: 42,
    lineHeight: 48,
    textAlign: 'center',
    width: '100%',
    paddingVertical: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  fuelUnit: {
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  segmentBar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    height: 44,
    borderWidth: 1.5,
    borderRadius: 12,
    overflow: 'hidden',
  },
  segmentSlot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  segmentAddSlot: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  segmentAdd: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentLabel: {
    fontSize: 15,
    textAlign: 'center',
    width: '100%',
  },
  segmentAddLabel: {
    fontSize: 20,
    lineHeight: 24,
  },
  segmentDivider: {
    width: 1,
    marginVertical: 8,
    opacity: 0.28,
  },
  scrim: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    borderRadius: 18,
    borderWidth: 2,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 12,
  },
  sheetTitle: {
    fontSize: 22,
    textAlign: 'center',
  },
  sheetBody: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
  },
  sheetRemove: {
    marginTop: 16,
    borderRadius: 12,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRemoveLabel: {
    fontSize: 18,
  },
  sheetCancel: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCancelLabel: {
    fontSize: 16,
  },
  ratioGrid: {
    gap: 10,
  },
  ratioRow: {
    flexDirection: 'row',
    gap: 10,
  },
  chip: {
    flex: 1,
    minHeight: 68,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  chipLabel: {
    fontSize: 19,
    textAlign: 'center',
    width: '100%',
  },
});
