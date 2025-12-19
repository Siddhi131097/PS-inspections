import * as React from "react"
import Svg, { Path } from "react-native-svg"
const TypeIcon = (props) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    fill="none"
    {...props}
  >
    <Path
      stroke={props.color ?? "#333"}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M1.684 8.395v5.132A1.184 1.184 0 0 0 2.87 14.71h10.263a1.184 1.184 0 0 0 1.184-1.184V8.395"
    />
    <Path
      stroke={props.color ?? "#333"}
      strokeLinejoin="round"
      d="M.5 4.448a.79.79 0 0 1 .79-.79h13.42a.79.79 0 0 1 .79.79v3.158a.79.79 0 0 1-.79.789H1.29a.79.79 0 0 1-.79-.79V4.449Z"
    />
    <Path
      stroke={props.color ?? "#333"}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.763 3.658V2.079a.79.79 0 0 0-.79-.79H6.027a.79.79 0 0 0-.789.79v1.579m-.79 3.947v2.369m7.106-2.369v2.369"
    />
  </Svg>
)
export default TypeIcon
