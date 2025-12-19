import * as React from 'react';
import { useTheme } from 'react-native-paper';
import Svg, {Path} from 'react-native-svg';

const Logout = props => {
const theme = useTheme();
 return (<Svg  width={25} height={25} fill="none" {...props}>
    <Path
     fill={theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor}
      d="M12.75 19.5a.75.75 0 0 0-.75-.75H6a.25.25 0 0 1-.25-.25v-12A.25.25 0 0 1 6 6.25h6a.75.75 0 1 0 0-1.5H6A1.75 1.75 0 0 0 4.25 6.5v12A1.75 1.75 0 0 0 6 20.25h6a.75.75 0 0 0 .75-.75Z"
    />
    <Path
     fill={theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor}
      d="M8.388 13.615a1 1 0 0 0 1 1h4.856c.023.355.052.71.086 1.066l.03.305a.718.718 0 0 0 1.025.578 16.802 16.802 0 0 0 4.885-3.539l.03-.031a.72.72 0 0 0 0-.998l-.03-.031a16.801 16.801 0 0 0-4.885-3.539.718.718 0 0 0-1.025.578l-.03.305c-.034.355-.063.71-.086 1.066H9.388a1 1 0 0 0-1 1v2.24Z"
    />
  </Svg>)
}
export default Logout;
