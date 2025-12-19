import * as React from 'react';
import Svg, {Path} from 'react-native-svg';
const PasswordIcon = props => (
  <Svg width={22} height={22} fill="none" {...props}>
    <Path
      stroke={props.color ?? "#333"}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={0.5}
      d="M11 11.587a1.494 1.494 0 0 0-.752 2.782V16.5h1.522v-2.131a1.504 1.504 0 0 0 .738-1.284A1.499 1.499 0 0 0 11 11.587Z"
    />
    <Path
      stroke={props.color ?? "#333"}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.633 8.145H5.363a1.98 1.98 0 0 0-1.98 1.98v7.832a1.98 1.98 0 0 0 1.98 1.98h11.27a1.98 1.98 0 0 0 1.98-1.98v-7.832a1.98 1.98 0 0 0-1.98-1.98ZM6.119 8.145V6.948a4.886 4.886 0 0 1 9.771 0v1.197"
    />
  </Svg>
);
export default PasswordIcon;
