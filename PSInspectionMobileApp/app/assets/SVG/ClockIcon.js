import * as React from "react"
import Svg, { Path } from "react-native-svg"
const ClockIcon = (props) => (
  <Svg
    width={12}
    height={12}
    fill="none"
    {...props}
  >
    <Path
      stroke={props.color ?? "#3730A3"}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M.75 6a5.25 5.25 0 1 0 10.5 0A5.25 5.25 0 0 0 .75 6Z"
    />
    <Path
      stroke={props.color ?? "#3730A3"}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 3.083V6l1.75 1.75"
    />
  </Svg>
)
export default ClockIcon
