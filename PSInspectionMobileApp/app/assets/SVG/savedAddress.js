import * as React from "react"
import { useTheme } from "react-native-paper";
import Svg, { Path } from "react-native-svg"
const SavedAddress = (props) => {
  const theme = useTheme();
  return (
    <Svg
    width={25}
    height={23}
    fill="none"
    {...props}
  >
    <Path
      fill={theme.dark ? theme.colors.whiteColor : "#333"}
      d="M24.749 5.456 21.78 3.17a2.5 2.5 0 0 0-.651-.296 2.5 2.5 0 0 0-.709-.123h-8.545L12.876 9h7.544c.205 0 .461-.046.707-.123.247-.076.484-.18.652-.295l2.968-2.29c.17-.113.253-.264.253-.417 0-.152-.084-.304-.251-.419ZM10.625.25h-1.25a.625.625 0 0 0-.625.625V5.25H4.58c-.208 0-.463.046-.709.124a2.419 2.419 0 0 0-.651.295L.251 7.956C.083 8.07 0 8.222 0 8.375c0 .151.083.303.251.419l2.969 2.29c.167.114.404.219.651.293.246.077.501.123.709.123h4.17v10.625a.625.625 0 0 0 .625.625h1.25a.624.624 0 0 0 .625-.625V.875a.625.625 0 0 0-.625-.625Z"
    />
  </Svg>
  )
}
export default SavedAddress
