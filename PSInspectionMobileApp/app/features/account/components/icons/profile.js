import * as React from 'react';
import {useTheme} from 'react-native-paper';
import Svg, {Path} from 'react-native-svg';

const Profile = props => {
  const theme = useTheme();
  return (
    <Svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} fill="none" {...props}>
      <Path
        fill={theme.dark ? theme.colors.whiteColor : '#333'}
        fillRule="evenodd"
        d="M9 7a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
        clipRule="evenodd"
      />
      <Path
        fill={theme.dark ? theme.colors.whiteColor : '#333'}
        d="M5.464 14.464A5 5 0 0 1 9 13h8a5 5 0 0 1 5 5 3 3 0 0 1-3 3H7a3 3 0 0 1-3-3 5 5 0 0 1 1.464-3.536Z"
      />
    </Svg>
  );
};

export default Profile;
