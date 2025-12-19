import * as React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

const GpsIcon = props => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      d="M12 2C7.58 2 4 5.58 4 10c0 4.65 4.99 7.74 7.28 11.81.18.31.49.49.72.49s.54-.18.72-.49C15.01 17.74 20 14.65 20 10c0-4.42-3.58-8-8-8z"
      fill="#008ffe"
    />
    {/* Transparent center hole */}
    <Circle cx={12} cy={10} r={3} fill="#fff" />
  </Svg>
);

export default GpsIcon;
