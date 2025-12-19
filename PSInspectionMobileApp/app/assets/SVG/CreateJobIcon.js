import * as React from 'react';
import Svg, {G, Path, Defs, ClipPath} from 'react-native-svg';

const CreateJobIcon = ({color, size = 30, ...props}) => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="none" {...props}>
    <G clipPath="url(#a)">
      <Path
        stroke={color}
        strokeWidth={2}
        d="M8 11.25a3.75 3.75 0 0 0 3.75-3.75M8 11.25A3.75 3.75 0 0 1 4.25 7.5M8 11.25V15m3.75-7.5A3.75 3.75 0 0 0 8 3.75m3.75 3.75h3.75M8 3.75A3.75 3.75 0 0 0 4.25 7.5M8 3.75V0M4.25 7.5H.5m2.5-5L5.5 5m5 5 2.5 2.5m0-10L10.5 5m-5 5L3 12.5M23 15a3.75 3.75 0 0 0 3.75-3.75M23 15a3.75 3.75 0 0 1-3.75-3.75M23 15v3.75m3.75-7.5A3.75 3.75 0 0 0 23 7.5m3.75 3.75h3.75M23 7.5a3.75 3.75 0 0 0-3.75 3.75M23 7.5V3.75m-3.75 7.5H15.5m2.5-5 2.5 2.5m5 5 2.5 2.5m0-10-2.5 2.5m-5 5-2.5 2.5m-6.25 10a3.75 3.75 0 0 0 3.75-3.75m-3.75 3.75A3.75 3.75 0 0 1 8 22.5m3.75 3.75V30m3.75-7.5a3.75 3.75 0 0 0-3.75-3.75m3.75 3.75h3.75m-7.5-3.75A3.75 3.75 0 0 0 8 22.5m3.75-3.75V15M8 22.5H4.25m2.5-5 2.5 2.5m5 5 2.5 2.5m0-10-2.5 2.5m-5 5-2.5 2.5"
      />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill="#fff" d="M.5 0h30v30H.5z" />
      </ClipPath>
    </Defs>
  </Svg>
);
export default CreateJobIcon;
