import * as React from 'react';
import { useTheme } from 'react-native-paper';
import Svg, {Path} from 'react-native-svg';
const EditIcon = ({color = '#333', size = 20, big = true, ...props}) => {
  const theme = useTheme()
  if (big) {
    return (
      <Svg width={size} height={size} fill="none" {...props}>
        <Path
          stroke={theme.dark?theme.colors.whiteColor :color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M17.09 12.441v4.44a2.37 2.37 0 0 1-2.369 2.369H3.12a2.37 2.37 0 0 1-2.369-2.383V5.279a2.356 2.356 0 0 1 2.37-2.37H7.56"
        />
        <Path
          stroke={theme.dark?theme.colors.whiteColor :color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="m17.09 6.995-4.085-4.086m-8.17 10.894v-2.165c.002-.357.144-.7.395-.953l9.532-9.532a1.359 1.359 0 0 1 1.934 0l2.151 2.151a1.36 1.36 0 0 1 0 1.934L9.315 14.77a1.36 1.36 0 0 1-.953.395H6.197a1.36 1.36 0 0 1-1.362-1.362Z"
        />
      </Svg>
    );
  } else {
    return (
      <Svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} fill="none" {...props}>
        <Path
          stroke={theme.dark?theme.colors.whiteColor :color ?? "#333"}
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M13.317 9.83v3.33a1.778 1.778 0 0 1-1.777 1.777h-8.7a1.78 1.78 0 0 1-1.777-1.787V4.46a1.767 1.767 0 0 1 1.778-1.778H6.17"
        />
        <Path
          stroke={theme.dark?theme.colors.whiteColor :color ?? "#333"}
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m13.317 5.746-3.063-3.064m-6.128 8.17V9.23c.001-.268.108-.525.296-.715l7.15-7.15a1.02 1.02 0 0 1 1.45 0l1.613 1.614a1.02 1.02 0 0 1 0 1.45l-7.149 7.15a1.02 1.02 0 0 1-.715.296H5.147a1.02 1.02 0 0 1-1.021-1.022Z"
        />
      </Svg>
    );
  }
};

export default EditIcon;
