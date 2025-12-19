import * as React from "react"
import Svg, { Path } from "react-native-svg"
const AimIcon = ({color = "#9D174D",size = 14,...props}) => (
    <Svg
        width={size}
        height={size}
        fill="none"
        {...props}
    >
        <Path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M.52 6.484a6.5 6.5 0 1 1 6.93 7"
        />
        <Path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.21 5.91A3 3 0 1 1 8.1 9.79M7 7 4.5 9.5m0 0-2-.5-2 2 2 .5.5 2 2-2-.5-2Z"
        />
    </Svg>
)
export default AimIcon
