import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

const ChatIcon = ({color, size = 30, ...props}) => (
  <Svg width={size} height={size} fill="none"  {...props}>
    <Path
      fill={color}
      d="M14 2.8a11.2 11.2 0 1 1-5.058 21.196l-.17-.091-5.103 1.274a.7.7 0 0 1-.868-.617v-.115l.02-.116 1.274-5.102-.088-.168a11.2 11.2 0 0 1-1.162-4.042l-.035-.535L2.8 14A11.2 11.2 0 0 1 14 2.8Zm.7 12.6h-4.2l-.126.011a.7.7 0 0 0 0 1.378l.126.011h4.2l.126-.011a.7.7 0 0 0 0-1.378L14.7 15.4Zm2.8-4.2h-7l-.126.011a.7.7 0 0 0 0 1.378l.126.011h7l.126-.011a.7.7 0 0 0 0-1.378L17.5 11.2Z"
    />
  </Svg>
);
export default ChatIcon;
