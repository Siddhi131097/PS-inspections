import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

const MarkAsReadIcon = props => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" {...props}>
    <Path
      fill="#81ADB5"
      d="m11.617 15.953-2.669-2.669.531-.531 2.138 2.137 4.266-4.266.53.53-4.796 4.799ZM9 8.25l5.769-3.75H3.231L9 8.25Zm0 .837L3 5.164v7.875c0 .134.043.245.13.331a.45.45 0 0 0 .332.13H7.05l.75.75H3.462c-.346 0-.634-.116-.865-.347a1.177 1.177 0 0 1-.347-.865V4.962c0-.345.116-.634.347-.865.232-.23.52-.347.864-.347H14.54c.345 0 .633.116.864.347.23.232.346.52.347.865v3.694l-.75.75V5.164L9 9.087Z"
    />
  </Svg>
);

export default MarkAsReadIcon;
