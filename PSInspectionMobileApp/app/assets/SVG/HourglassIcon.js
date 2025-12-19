import * as React from "react"
import Svg, { Path } from "react-native-svg"
const HourglassIcon = (props) => (
  <Svg
    width={12}
    height={14}
    fill="none"
    {...props}
  >
    <Path
      stroke={props.color ?? "#B45309"}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.083 1.167v1.75A4.083 4.083 0 0 1 6 7m0 0a4.083 4.083 0 0 1-4.083-4.083v-1.75M6 7a4.083 4.083 0 0 1 4.083 4.083v1.75M6 7a4.083 4.083 0 0 0-4.083 4.083v1.75M1.333 1.167h9.334m0 11.666H1.333"
    />
  </Svg>
)
export default HourglassIcon
