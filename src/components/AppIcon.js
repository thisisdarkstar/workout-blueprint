import React from 'react';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';

export const AppIcon = ({ size = 64, color = '#00ff88' }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Rect x="4" y="4" width="56" height="56" rx="12" fill="#0a0a0a" />
    <Circle cx="32" cy="32" r="24" fill="none" stroke={color} strokeWidth="2.5" />
    <Path
      d="M20 38 L28 26 L36 38 L44 28"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="32" cy="44" r="3" fill={color} />
  </Svg>
);

export default AppIcon;