import * as React from 'react';
import Svg, {Rect, G, Path, Defs, ClipPath} from 'react-native-svg';

const NotificationIcon = props => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={36} height={36} fill="none" {...props}>
    <Rect width={35} height={35} x={0.5} y={0.5} stroke="#333" rx={17.5} />
    <G fill="#333" clipPath="url(#a)">
      <Path d="M18 17.333a4.974 4.974 0 1 0 .013-9.947A4.974 4.974 0 0 0 18 17.333Zm0-8.62a3.64 3.64 0 1 1 .013 7.28A3.64 3.64 0 0 1 18 8.713ZM10 27.26v-4.08a10.754 10.754 0 0 1 8-3.333c2.042-.028 4.052.51 5.807 1.553l.9-1.007a12.353 12.353 0 0 0-6.707-1.9 11.8 11.8 0 0 0-9.193 4.04.667.667 0 0 0-.14.4v4.327A1.374 1.374 0 0 0 10 28.667h8.26l-1.267-1.334L10 27.26ZM26 27.26v.073h-2.1l-1.2 1.334H26a1.374 1.374 0 0 0 1.333-1.38v-3.82L26 24.953v2.307Z" />
      <Path d="M29.173 18.413a.667.667 0 0 0-.94.054l-7.746 8.666-3.467-3.726a.665.665 0 0 0-.94-.074.667.667 0 0 0-.04.947l4.46 4.8 8.727-9.747a.667.667 0 0 0-.054-.92Z" />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill="#fff" d="M6 6h24v24H6z" />
      </ClipPath>
    </Defs>
  </Svg>
);

export default NotificationIcon;
