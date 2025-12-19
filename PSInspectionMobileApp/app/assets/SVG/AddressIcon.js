import * as React from 'react';
import Svg, {Path} from 'react-native-svg';
const AddressIcon = props => {
  return (
    <Svg width={18} height={21} fill="none" {...props}>
      <Path
        stroke={props.color}
        strokeWidth={1.5}
        d="M16.333 8.167c0 4.05-7.333 11-7.333 11s-7.333-6.95-7.333-11a7.333 7.333 0 1 1 14.666 0Z"
      />
      <Path
        stroke={props.color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 9.083A.917.917 0 1 0 9 7.25a.917.917 0 0 0 0 1.833Z"
      />
    </Svg>
  );
};

export default AddressIcon;
