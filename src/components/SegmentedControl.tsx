import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Palette } from '../theme';

type Option<T extends string> = {
  value: T;
  label: string;
  testID?: string;
};

type Props<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  colors: Palette;
  tall?: boolean;
};

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  colors,
  tall = false,
}: Props<T>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.track, { backgroundColor: colors.segmentTrack, borderRadius: tall ? 12 : 10 }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            testID={option.testID}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              {
                borderRadius: tall ? 10 : 8,
                paddingVertical: tall ? 12 : 8,
                backgroundColor: selected ? colors.segmentActive : 'transparent',
                opacity: pressed && !selected ? 0.72 : 1,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              maxFontSizeMultiplier={1.2}
              style={{
                color: selected ? colors.segmentActiveText : colors.segmentText,
                fontSize: tall ? 16 : 13,
                fontWeight: selected ? '600' : '500',
                textAlign: 'center',
                width: '100%',
              }}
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
  track: {
    flexDirection: 'row',
    padding: 3,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 32,
  },
});
