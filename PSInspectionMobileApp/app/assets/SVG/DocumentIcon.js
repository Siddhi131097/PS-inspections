import * as React from "react"
import Svg, { Path } from "react-native-svg"
const DocumentIcon = (props) => (
  <Svg
    width={20}
    height={16}
    fill="none"
    {...props}
  >
    <Path
      fill={props.color ?? "#009F4D"}
      fillRule="evenodd"
      d="M2.25.501A2.25 2.25 0 0 0 0 2.751v10.5a2.25 2.25 0 0 0 2.25 2.25h15.5a2.25 2.25 0 0 0 2.25-2.25v-10.5a2.25 2.25 0 0 0-2.25-2.25H2.25Zm-.75 2.25a.75.75 0 0 1 .75-.75h15.5a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75H2.25a.75.75 0 0 1-.75-.75v-10.5Z"
      clipRule="evenodd"
    />
  </Svg>
)
export default DocumentIcon
