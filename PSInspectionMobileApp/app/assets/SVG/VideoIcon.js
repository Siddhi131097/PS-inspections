import * as React from 'react';
import Svg, {Rect, Path, Polygon} from 'react-native-svg';

const VideoIcon = props => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
    {/* body */}
    <Rect x="3" y="6" width="13" height="12" rx="2" fill={props.color ?? '#000'} />
    {/* lens / right triangle (play) */}
    <Polygon points="18,9 21,7.5 21,16.5 18,15" fill={props.color ?? '#000'} />
    {/* inner cutout to make body appear like a camera outline (simple) */}
    <Path d="M5 8h9v8H5z" fill={props.fill ?? 'none'} />
  </Svg>
);

export default VideoIcon;
