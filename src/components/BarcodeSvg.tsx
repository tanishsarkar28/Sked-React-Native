import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { encodeCode128B } from '../services/code128Encoder';
import { SkedColors, SkedFonts } from '../theme/theme';

interface BarcodeSvgProps {
  value: string;
  height?: number;
  width?: number;
}

export const BarcodeSvg: React.FC<BarcodeSvgProps> = ({
  value,
  height = 68,
  width = 280,
}) => {
  const modules = useMemo(() => encodeCode128B(value), [value]);
  const moduleWidth = modules.length > 0 ? width / modules.length : 1;

  return (
    <View style={styles.wrapper}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {modules.map((isBar, idx) =>
          isBar ? (
            <Rect
              key={idx}
              x={idx * moduleWidth}
              y={0}
              width={moduleWidth + 0.25}
              height={height}
              fill="#0A0A0A"
            />
          ) : null
        )}
      </Svg>
      <Text style={styles.codeLabel}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeLabel: {
    marginTop: 6,
    fontFamily: SkedFonts.bodySemiBold,
    fontSize: 12,
    letterSpacing: 3,
    color: SkedColors.ink,
    fontVariant: ['tabular-nums'],
  },
});
