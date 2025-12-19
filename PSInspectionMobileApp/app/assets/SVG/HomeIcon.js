import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

const HomeIcon = ({color, size = 30, ...props}) => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="none" {...props}>
    <Path
      fill={color}
      d="M23.111 25H5.89c-.767 0-1.389-.574-1.389-1.282V13.93c0-1.18.586-2.293 1.588-3.022l7.896-5.743a.89.89 0 0 1 1.032 0l7.896 5.743c1.003.729 1.588 1.842 1.588 3.02v9.79c0 .708-.622 1.282-1.389 1.282Z"
    />
    <Path fill="#fff" d="M12.5 21a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4h-4v-4Z" />
  </Svg>
);
export default HomeIcon;
