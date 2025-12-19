import * as React from 'react';
import { useTheme } from 'react-native-paper';
import Svg, {Path} from 'react-native-svg';

const ContactUs = props => {
  const theme = useTheme();
  return (<Svg  width={25} height={25} fill="none" {...props}>
    <Path fill={theme.dark ? theme.colors.blackColor : theme.colors.whiteColor} d="M11 8h7v10h-7z" />
    <Path
      fill={theme.dark ? theme.colors.whiteColor : "#333"}
      fillRule="evenodd"
      d="M8.316 4h11.367C20.976 4 22 4.898 22 5.984v14.032C22 21.102 20.976 22 19.683 22H8.316C7.024 22 6 21.102 6 20.016v-1.087h1.508c.808 0 1.455-.614 1.455-1.323 0-.708-.646-1.275-1.455-1.275H6v-2.032h1.508c.808 0 1.455-.567 1.455-1.323 0-.708-.646-1.275-1.455-1.275H6V9.669h1.508c.808 0 1.455-.567 1.455-1.275 0-.709-.646-1.323-1.455-1.323H6V5.984C6 4.898 7.024 4 8.316 4Zm6.25 5.858c.862 0 1.562.614 1.562 1.37 0 .756-.7 1.37-1.562 1.37-.862 0-1.563-.614-1.563-1.37 0-.756.7-1.37 1.563-1.37Zm-1.455 3.827h2.91c.753 0 1.4.567 1.4 1.228v1.229h-5.71v-1.229c0-.661.646-1.228 1.4-1.228Z"
      clipRule="evenodd"
    />
    <Path
      fill={theme.dark ? theme.colors.whiteColor : "#333"}
      fillRule="evenodd"
      d="M4.709 7.685h2.598c.378 0 .709.33.709.709 0 .378-.33.661-.709.661H4.71C4.33 9.055 4 8.772 4 8.394c0-.378.33-.709.709-.709ZM4.709 12.315h2.598c.378 0 .709.283.709.661 0 .426-.33.709-.709.709H4.71c-.378 0-.709-.283-.709-.661 0-.426.33-.71.709-.71ZM4.709 16.945h2.598c.378 0 .709.283.709.661 0 .378-.33.709-.709.709H4.71A.727.727 0 0 1 4 17.606c0-.378.33-.661.709-.661Z"
      clipRule="evenodd"
    />
  </Svg>)
}
export default ContactUs;
