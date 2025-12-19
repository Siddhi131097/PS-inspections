import * as React from "react"
import Svg, { Path } from "react-native-svg"
const CheckIcon = (props) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    width={13}
    height={10}
    fill="none"
    {...props}
  >
    <Path
      fill={props.color ?? "#115955"}
      d="M12.21 1.033 3.837 9.82 0 5.792.984 4.76l2.853 2.988L11.227 0l.983 1.033Z"
    />
  </Svg>
)
export default CheckIcon
