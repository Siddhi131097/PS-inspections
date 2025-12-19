import * as React from 'react';
import { useTheme } from 'react-native-paper';
import Svg, {Path} from 'react-native-svg';

const ChangePassword = props => {
const theme = useTheme();
return (  <Svg  width={25} height={25} fill="none" {...props}>
    <Path
      fill={theme.dark ? theme.colors.whiteColor:"#333"}
      d="M8.6 12.1a.9.9 0 0 1-.9-.9V8.5a4.502 4.502 0 0 1 7.679-3.188 4.581 4.581 0 0 1 1.175 2.064.9.9 0 0 1-1.74.454l-.002-.006a2.764 2.764 0 0 0-.708-1.24A2.702 2.702 0 0 0 9.5 8.5v2.7a.9.9 0 0 1-.9.9Zm3.6 6.3a.9.9 0 0 1-.9-.9v-2.7a.9.9 0 0 1 1.8 0v2.7a.9.9 0 0 1-.9.9Z"
    />
    <Path
      fill={theme.dark ? theme.colors.whiteColor:"#333"}
      d="M16.7 10.3h-9A2.7 2.7 0 0 0 5 13v6.3A2.7 2.7 0 0 0 7.7 22h9a2.7 2.7 0 0 0 2.7-2.7V13a2.7 2.7 0 0 0-2.7-2.7Zm-3.6 7.2a.9.9 0 0 1-1.8 0v-2.7a.9.9 0 1 1 1.8 0v2.7Z"
    />
    <Path
      fill={theme.dark ? theme.colors.blackColor : theme.colors.whiteColor}
      stroke={theme.dark ? theme.colors.blackColor : theme.colors.whiteColor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={0.5}
      d="M12.488 14a1.495 1.495 0 0 0-.751 2.782v2.131h1.521v-2.13a1.504 1.504 0 0 0 .738-1.284A1.499 1.499 0 0 0 12.488 14Z"
    />
  </Svg>)
}

export default ChangePassword;
