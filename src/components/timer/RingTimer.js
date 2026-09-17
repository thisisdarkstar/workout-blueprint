import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { THEME } from '../../constants/theme';

const RING_R = 90;
const RING_CIRC = 2 * Math.PI * RING_R;

export default function RingTimer({ seconds, total, color }) {
  const pct = total > 0 ? seconds / total : 0;
  const dash = pct * RING_CIRC;
  return (
    <Svg width={220} height={220} style={styles.ring}>
      {/* Track */}
      <Circle cx={110} cy={110} r={RING_R} stroke={THEME.border} strokeWidth={10} fill="none" />
      {/* Fill */}
      <Circle
        cx={110} cy={110} r={RING_R}
        stroke={color}
        strokeWidth={10}
        fill="none"
        strokeDasharray={`${dash} ${RING_CIRC}`}
        strokeDashoffset={0}
        strokeLinecap="round"
        transform="rotate(-90 110 110)"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  ring: {},
});
