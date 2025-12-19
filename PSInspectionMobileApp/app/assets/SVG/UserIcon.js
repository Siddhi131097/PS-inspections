import * as React from 'react';
import Svg, {Path} from 'react-native-svg';
const UserIcon = props => (
  <Svg width={16} height={20} fill="none" {...props}>
    <Path
      stroke={props.color ?? "#000"}
      d="M8 8.167A3.667 3.667 0 1 0 8 .833a3.667 3.667 0 0 0 0 7.334ZM15.333 15.042c0 2.278 0 4.125-7.333 4.125S.667 17.319.667 15.042c0-2.278 3.283-4.125 7.333-4.125 4.05 0 7.333 1.847 7.333 4.125Z"
    />
  </Svg>
);
export default UserIcon;
