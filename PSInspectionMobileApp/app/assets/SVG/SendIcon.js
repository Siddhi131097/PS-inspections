import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

const SendIcon = props => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} fill="none" {...props}>
    <Path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M25.667 14 3.5 23.333 7.657 14 3.5 4.667 25.667 14Zm0 0H7.583"
    />
  </Svg>
);
export default SendIcon;
