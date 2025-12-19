import * as React from "react"
import Svg, { Path } from "react-native-svg"
const EyeIcon = (props) => (
  <Svg
    width={24}
    height={17}
    fill="none"
    {...props}
  >
    <Path fill="#009F4D" d="M12 11.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    <Path
      fill="#009F4D"
      d="M23.205 8.245A12.517 12.517 0 0 0 12 .25 12.518 12.518 0 0 0 .795 8.245a.75.75 0 0 0 0 .51A12.517 12.517 0 0 0 12 16.75a12.517 12.517 0 0 0 11.205-7.995.75.75 0 0 0 0-.51ZM12 13.375A4.875 4.875 0 1 1 16.875 8.5 4.883 4.883 0 0 1 12 13.375Z"
    />
  </Svg>
)
export default EyeIcon
