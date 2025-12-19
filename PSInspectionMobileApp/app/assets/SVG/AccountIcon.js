import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

const AccountIcon = ({color, size = 30, ...props}) => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="none" {...props}>
    <Path
      fill={color}
      d="M10.885 9.615a4.616 4.616 0 1 1 9.231 0 4.616 4.616 0 0 1-9.231 0ZM7.808 25h15.384a2.308 2.308 0 0 0 2.308-2.308 6.923 6.923 0 0 0-6.923-6.923h-6.154A6.923 6.923 0 0 0 5.5 22.692 2.308 2.308 0 0 0 7.808 25Z"
    />
  </Svg>
);
export default AccountIcon;
