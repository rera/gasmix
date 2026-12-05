import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import dropIcon from './assets/drop.png';
import tachometerIcon from './assets/tachometer.png';
import { RatioModal } from './src/components/RatioModal';
import { SegmentedControl } from './src/components/SegmentedControl';
import {
  formatAmount,
  oilAmount,
  oilToAdd,
  ratioFor,
  ratioLabel,
  sanitizeDecimal,
  unitCopy,
  type RatioChoice,
  type UnitSystem,
} from './src/mix';
import { defaultPreferences, type Preferences } from './src/preferences';
import { loadPreferences, savePreferences } from './src/storage';
import { darkPalette, lightPalette, type Palette } from './src/theme';

const RATIO_OPTIONS: { value: RatioChoice; label: string; testID: string }[] = [
  { value: '16', label: '16:1', testID: 'ratio-16' },
  { value: '32', label: '32:1', testID: 'ratio-32' },
  { value: '40', label: '40:1', testID: 'ratio-40' },
  { value: '50', label: '50:1', testID: 'ratio-50' },
  { value: 'custom', label: 'Custom', testID: 'ratio-custom' },
];

const UNIT_OPTIONS: { value: UnitSystem; label: string; testID: string }[] = [
  { value: 'us', label: 'US', testID: 'unit-us' },
  { value: 'metric', label: 'Metric', testID: 'unit-metric' },
];

type LayoutMode = 'phone' | 'compact' | 'tablet';

function layoutMode(width: number, height: number): LayoutMode {
  if (Math.min(width, height) >= 600) {
    return 'tablet';
  }
  if (width > height) {
    return 'compact';
  }
  return 'phone';
}

function perUnitHint(ratio: number | null, units: UnitSystem): string | null {
  if (ratio == null) {
    return null;
  }
  const oil = oilAmount(1, ratio, units);
  if (oil == null) {
    return null;
  }
  const copy = unitCopy(units);
  return `${formatAmount(oil)} ${copy.oilSymbol} of oil per ${copy.fuelSingular}`;
}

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

type CalculatorProps = {
  colors: Palette;
  prefs: Preferences;
  oilText: string;
  hint: string | null;
  ratioText: string;
  ratioValue: RatioChoice;
  onFuel: (value: string) => void;
  onRatio: (value: RatioChoice) => void;
  onUnits: (value: UnitSystem) => void;
};

export default function App() {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? darkPalette : lightPalette;
  useWebFieldReset();
  const { width, height } = useWindowDimensions();
  const mode = layoutMode(width, height);
  const { prefs, setPrefs, ready } = useStoredPreferences();
  const [customOpen, setCustomOpen] = useState(false);

  const ratio = ratioFor(prefs.ratioChoice, prefs.customRatio);
  const oil = oilToAdd(prefs.fuel, prefs.ratioChoice, prefs.customRatio, prefs.unitSystem);
  const copy = unitCopy(prefs.unitSystem);
  const oilText = oil == null ? '—' : formatAmount(oil);
  const hint = perUnitHint(ratio, prefs.unitSystem);
  const ratioText = ratioLabel(prefs.ratioChoice, prefs.customRatio);

  function onFuel(value: string) {
    setPrefs({ ...prefs, fuel: sanitizeDecimal(value) });
  }

  function onUnits(unitSystem: UnitSystem) {
    setPrefs({ ...prefs, unitSystem });
  }

  function onRatio(choice: RatioChoice) {
    if (choice === 'custom') {
      setCustomOpen(true);
      return;
    }
    setPrefs({ ...prefs, ratioChoice: choice });
  }

  const calculator: CalculatorProps = {
    colors,
    prefs,
    oilText,
    hint,
    ratioText,
    ratioValue: customOpen ? 'custom' : prefs.ratioChoice,
    onFuel,
    onRatio,
    onUnits,
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {ready ? (
          <SafeAreaView style={styles.root} edges={['top', 'right', 'bottom', 'left']}>
            {mode === 'phone' ? <PhoneLayout {...calculator} /> : <SplitLayout {...calculator} mode={mode} />}
          </SafeAreaView>
        ) : null}
        <RatioModal
          visible={customOpen}
          initialValue={prefs.customRatio}
          units={prefs.unitSystem}
          colors={colors}
          onCancel={() => setCustomOpen(false)}
          onConfirm={(customRatio) => {
            setPrefs({ ...prefs, ratioChoice: 'custom', customRatio });
            setCustomOpen(false);
          }}
        />
      </View>
    </SafeAreaProvider>
  );
}

function PhoneLayout({
  colors,
  prefs,
  oilText,
  hint,
  ratioText,
  ratioValue,
  onFuel,
  onRatio,
  onUnits,
}: CalculatorProps) {
  const copy = unitCopy(prefs.unitSystem);
  const { width } = useWindowDimensions();
  const valueSize = width < 360 ? 52 : 68;

  return (
    <ScrollView
      contentContainerStyle={styles.phoneScroll}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <AmountBand
        colors={colors}
        background={colors.oilCard}
        title="Oil"
        unit={copy.oil}
        icon={dropIcon}
        iconStyle={styles.dropIcon}
        value={oilText}
        valueColor={colors.oilValue}
        valueSize={valueSize}
        editable={false}
        testID="oil-value"
        accessibilityLabel={
          oilText === '—' ? `Oil to add, none yet, ${copy.oil}` : `Oil to add, ${oilText} ${copy.oil}`
        }
      />
      <AmountBand
        colors={colors}
        background={colors.fuelCard}
        title="Fuel"
        unit={copy.fuel}
        icon={tachometerIcon}
        iconStyle={styles.tachIcon}
        value={prefs.fuel}
        valueColor={colors.fuelValue}
        valueSize={valueSize}
        editable
        onChange={onFuel}
        testID="fuel-input"
        accessibilityLabel={`Fuel amount in ${copy.fuel}`}
      />
      <View style={styles.phoneControls}>
        <SectionTitle
          colors={colors}
          title="Mixture ratio"
          detail={prefs.ratioChoice === 'custom' ? ratioText : undefined}
          onBrand
        />
        <SegmentedControl
          label="Mixture ratio"
          options={RATIO_OPTIONS}
          value={ratioValue}
          onChange={onRatio}
          colors={colors}
        />
        <Text style={[styles.hint, { color: colors.onBackgroundMuted }]}>
          {hint ?? 'Set a ratio greater than zero'}
        </Text>
        <SectionTitle colors={colors} title="Measurements" onBrand />
        <SegmentedControl
          label="Measurements"
          options={UNIT_OPTIONS}
          value={prefs.unitSystem}
          onChange={onUnits}
          colors={colors}
        />
      </View>
      <View style={styles.spacer} />
      <View style={styles.phoneWordmark}>
        <Wordmark color={colors.onBackground} size={64} />
      </View>
    </ScrollView>
  );
}

function SplitLayout({
  colors,
  prefs,
  oilText,
  hint,
  ratioText,
  ratioValue,
  onFuel,
  onRatio,
  onUnits,
  mode,
}: CalculatorProps & { mode: 'compact' | 'tablet' }) {
  const copy = unitCopy(prefs.unitSystem);
  const { width } = useWindowDimensions();
  const tablet = mode === 'tablet';
  const pad = tablet ? 28 : 14;
  const roomy = tablet && width >= 1080;

  return (
    <View style={[styles.splitFrame, { paddingHorizontal: pad, paddingBottom: pad, maxWidth: tablet ? 1120 : undefined }]}>
      {tablet ? (
        <View style={styles.tabletHeader}>
          <Wordmark color={colors.onBackground} size={42} />
        </View>
      ) : null}
      <View style={[styles.split, { gap: tablet ? 20 : 12 }]}>
        <View
          style={[
            styles.card,
            styles.hero,
            {
              backgroundColor: colors.oilCard,
              borderRadius: tablet ? 24 : 16,
              flex: roomy ? 1.15 : 1,
            },
          ]}
        >
          <Image source={dropIcon} style={tablet ? styles.heroDrop : styles.dropIcon} accessibilityIgnoresInvertColors />
          <Text style={[styles.eyebrow, { color: colors.subtitle }]}>Oil</Text>
          <Text
            testID="oil-value"
            accessibilityLabel={
              oilText === '—' ? `Oil to add, none yet, ${copy.oil}` : `Oil to add, ${oilText} ${copy.oil}`
            }
            maxFontSizeMultiplier={1.4}
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[
              styles.heroValue,
              {
                color: colors.oilValue,
                fontSize: tablet ? 104 : 56,
                lineHeight: tablet ? 112 : 64,
              },
            ]}
          >
            {oilText}
          </Text>
          <Text style={[styles.heroUnit, { color: colors.subtitle }]}>{copy.oil}</Text>
          <Text style={[styles.heroRatio, { color: colors.title }]}>{ratioText}</Text>
        </View>
        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={styles.formScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.card,
              styles.form,
              {
                backgroundColor: colors.fuelCard,
                borderRadius: tablet ? 24 : 16,
                justifyContent: tablet && !roomy ? 'space-evenly' : 'center',
              },
            ]}
          >
            <SectionTitle colors={colors} title="Fuel" detail={copy.fuel} />
            <View style={styles.fieldRow}>
              <Image source={tachometerIcon} style={styles.tachIcon} accessibilityIgnoresInvertColors />
              <View style={styles.field}>
                <TextInput
                  accessibilityLabel={`Fuel amount in ${copy.fuel}`}
                  testID="fuel-input"
                  value={prefs.fuel}
                  onChangeText={onFuel}
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  placeholder="0"
                  placeholderTextColor={colors.placeholder}
                  selectionColor={colors.button}
                  underlineColorAndroid="transparent"
                  maxFontSizeMultiplier={1.4}
                  style={[styles.fieldInput, { color: colors.fuelValue, fontSize: tablet ? 48 : 36 }]}
                />
                <View style={[styles.underline, { backgroundColor: colors.line }]} />
              </View>
            </View>
            <View style={[styles.separator, { backgroundColor: colors.line }]} />
            <SectionTitle colors={colors} title="Mixture ratio" />
            <SegmentedControl
              label="Mixture ratio"
              options={RATIO_OPTIONS}
              value={ratioValue}
              onChange={onRatio}
              colors={colors}
              tall={roomy}
            />
            <Text style={[styles.hint, styles.hintOnCard, { color: colors.subtitle }]}>
              {hint ?? 'Set a ratio greater than zero'}
            </Text>
            <View style={[styles.separator, { backgroundColor: colors.line }]} />
            <SectionTitle colors={colors} title="Measurements" />
            <SegmentedControl
              label="Measurements"
              options={UNIT_OPTIONS}
              value={prefs.unitSystem}
              onChange={onUnits}
              colors={colors}
              tall={roomy}
            />
            {tablet ? null : (
              <View style={styles.compactWordmark}>
                <Wordmark color={colors.title} size={32} />
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

function AmountBand({
  colors,
  background,
  title,
  unit,
  icon,
  iconStyle,
  value,
  valueColor,
  valueSize,
  editable,
  onChange,
  testID,
  accessibilityLabel,
}: {
  colors: Palette;
  background: string;
  title: string;
  unit: string;
  icon: number;
  iconStyle: { width: number; height: number };
  value: string;
  valueColor: string;
  valueSize: number;
  editable: boolean;
  onChange?: (value: string) => void;
  testID: string;
  accessibilityLabel: string;
}) {
  return (
    <View style={[styles.band, { backgroundColor: background }]}>
      <View style={styles.bandHeader}>
        <Text style={[styles.bandTitle, { color: colors.title }]}>{title}</Text>
        <Text style={[styles.bandUnit, { color: colors.subtitle }]}>{unit}</Text>
      </View>
      <View style={styles.bandBody}>
        <Image source={icon} style={iconStyle} accessibilityIgnoresInvertColors />
        {editable ? (
          <View style={styles.field}>
            <TextInput
              accessibilityLabel={accessibilityLabel}
              testID={testID}
              value={value}
              onChangeText={onChange}
              keyboardType="decimal-pad"
              inputMode="decimal"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.button}
              underlineColorAndroid="transparent"
              maxFontSizeMultiplier={1.3}
              style={[styles.bandInput, { color: valueColor, fontSize: valueSize }]}
            />
            <View style={[styles.underline, { backgroundColor: colors.line }]} />
          </View>
        ) : (
          <Text
            testID={testID}
            accessibilityLabel={accessibilityLabel}
            maxFontSizeMultiplier={1.3}
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[styles.bandValue, { color: valueColor, fontSize: valueSize }]}
          >
            {value}
          </Text>
        )}
      </View>
    </View>
  );
}

function SectionTitle({
  colors,
  title,
  detail,
  onBrand = false,
}: {
  colors: Palette;
  title: string;
  detail?: string;
  onBrand?: boolean;
}) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={[styles.sectionLabel, { color: onBrand ? colors.onBackground : colors.title }]}>{title}</Text>
      {detail ? (
        <Text style={[styles.sectionDetail, { color: onBrand ? colors.onBackgroundMuted : colors.subtitle }]}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

function Wordmark({ color, size }: { color: string; size: number }) {
  return (
    <Text accessibilityRole="header" style={{ fontSize: size, letterSpacing: -1 }}>
      <Text style={{ color, fontWeight: '300' }}>Gas</Text>
      <Text style={{ color, fontWeight: '600' }}>Mix</Text>
    </Text>
  );
}

function useWebFieldReset() {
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
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  phoneScroll: {
    flexGrow: 1,
  },
  band: {
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 18,
  },
  bandHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  bandTitle: {
    flex: 1,
    fontSize: 24,
    fontWeight: '300',
  },
  bandUnit: {
    fontSize: 18,
    fontWeight: '300',
  },
  bandBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 16,
  },
  bandValue: {
    flex: 1,
    fontWeight: '300',
  },
  bandInput: {
    fontWeight: '300',
    paddingVertical: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  dropIcon: {
    width: 34,
    height: 48,
  },
  tachIcon: {
    width: 54,
    height: 42,
  },
  heroDrop: {
    width: 58,
    height: 84,
    marginBottom: 12,
  },
  phoneControls: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 8,
  },
  hint: {
    fontSize: 15,
    marginTop: 8,
    marginBottom: 8,
  },
  hintOnCard: {
    marginBottom: 4,
  },
  spacer: {
    flexGrow: 1,
    minHeight: 28,
  },
  phoneWordmark: {
    alignItems: 'flex-end',
    paddingRight: 24,
    paddingBottom: 12,
  },
  splitFrame: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    paddingTop: 8,
  },
  tabletHeader: {
    paddingBottom: 12,
    paddingLeft: 4,
  },
  split: {
    flex: 1,
    flexDirection: 'row',
  },
  card: {
    overflow: 'hidden',
  },
  hero: {
    flex: 1.15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 32,
  },
  eyebrow: {
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  heroValue: {
    fontWeight: '300',
    marginTop: 4,
    textAlign: 'center',
  },
  heroUnit: {
    fontSize: 20,
    fontWeight: '400',
    marginTop: 2,
  },
  heroRatio: {
    fontSize: 22,
    fontWeight: '600',
    marginTop: 18,
  },
  formScroll: {
    flex: 1,
  },
  formScrollContent: {
    flexGrow: 1,
  },
  form: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 22,
    gap: 8,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  field: {
    flex: 1,
  },
  fieldInput: {
    fontWeight: '300',
    paddingVertical: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  underline: {
    height: StyleSheet.hairlineWidth,
    marginTop: 4,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  sectionLabel: {
    flex: 1,
    fontSize: 18,
    fontWeight: '500',
  },
  sectionDetail: {
    fontSize: 16,
    fontWeight: '400',
  },
  compactWordmark: {
    alignItems: 'flex-end',
    marginTop: 16,
  },
});
