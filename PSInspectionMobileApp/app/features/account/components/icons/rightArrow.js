import * as React from 'react';
import { useTheme } from 'react-native-paper';
import Svg, {Path} from 'react-native-svg';

const RightArrow = props => {
const theme = useTheme();
  return (<Svg width={6} height={11} fill="none" {...props}>
    <Path stroke={theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor} strokeLinecap="round" strokeLinejoin="round" d="M1.333 9.667 5.5 5.5 1.333 1.333" />
  </Svg>)
}


export default RightArrow;
