import * as React from 'react';
import Svg, {Path} from 'react-native-svg';
const SearchIcon = props => (
  <Svg width={17} height={17} fill="none" {...props}>
    <Path fill="#AEAEB2" d="M14 7a7.002 7.002 0 0 1-11.95 4.95A7 7 0 1 1 14 7Z" />
    <Path stroke="#AEAEB2" strokeLinecap="round" strokeWidth={2} d="m16 16-2-2" />
  </Svg>
);
export default SearchIcon;
