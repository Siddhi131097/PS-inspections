import * as React from 'react';
import { useTheme } from 'react-native-paper';
import Svg, {Path} from 'react-native-svg';

const NotificationPreferenceIcon = props => {
const theme = useTheme()
  return (<Svg xmlns="http://www.w3.org/2000/svg" width={24} height={25} fill="none" {...props}>
    <Path
      fill={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
      d="M19 18.381v.905H3v-.905l1.778-1.81v-5.428c0-2.805 1.804-5.275 4.444-6.071V4.81c0-.48.188-.94.52-1.28.334-.34.786-.53 1.258-.53s.924.19 1.257.53c.334.34.52.8.52 1.28v.262c2.64.796 4.445 3.266 4.445 6.07v5.43L19 18.38Zm-6.222 1.81c0 .48-.188.94-.52 1.279-.334.34-.786.53-1.258.53s-.924-.19-1.257-.53c-.333-.34-.52-.8-.52-1.28"
    />
  </Svg>)
}
export default NotificationPreferenceIcon;
