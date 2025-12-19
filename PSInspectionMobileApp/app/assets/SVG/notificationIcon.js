import * as React from 'react';
import {useTheme} from 'react-native-paper';

import Svg, {Path, Circle} from 'react-native-svg';

const NotificationIcon = props => {
  const theme = useTheme();

  return (
    <Svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} fill="none" {...props}>
      <Path
        fill={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
        d="M10 21h4c0 1.1-.9 2-2 2s-2-.9-2-2Zm11-2v1H3v-1l2-2v-6c0-3.1 2-5.8 5-6.7V4c0-1.1.9-2 2-2s2 .9 2 2v.3c3 .9 5 3.6 5 6.7v6l2 2Zm-4-8c0-2.8-2.2-5-5-5s-5 2.2-5 5v7h10v-7Z"
      />
      {props.getNotification && <Circle cx={16.5} cy={8.5} r={6.5} fill="#009F4D" />}
    </Svg>
  );
};

export default NotificationIcon;
