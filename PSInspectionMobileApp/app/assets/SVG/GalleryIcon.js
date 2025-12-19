import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

const GalleryIcon = props => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} fill="none" {...props}>
    <Path
      stroke={props.color ?? "#333"}
      d="M1.667 10c0-3.928 0-5.893 1.22-7.113 1.221-1.22 3.185-1.22 7.113-1.22 3.928 0 5.892 0 7.112 1.22 1.221 1.221 1.221 3.185 1.221 7.113 0 3.928 0 5.893-1.22 7.113-1.22 1.22-3.185 1.22-7.113 1.22-3.928 0-5.893 0-7.114-1.22-1.22-1.22-1.22-3.185-1.22-7.113Z"
    />
    <Path stroke={props.color ?? "#333"} strokeWidth={1.5} d="M13.333 8.333a1.667 1.667 0 1 0 0-3.333 1.667 1.667 0 0 0 0 3.333Z" />
    <Path
      stroke={props.color ?? "#333"}
      strokeLinecap="round"
      d="m1.667 10.417 1.46-1.278a1.917 1.917 0 0 1 2.616.088l3.575 3.575a1.667 1.667 0 0 0 2.137.185l.249-.175a2.5 2.5 0 0 1 3.11.187l2.686 2.418"
    />
  </Svg>
);
export default GalleryIcon;
