import * as React from "react"
import Svg, { Path } from "react-native-svg"
const WarningIcon = ({ color = "#B91C1C", size = 14, ...props }) => (
    <Svg
        width={size}
        height={size}
        fill="none"
        {...props}
    >
        <Path
            stroke={color}
            strokeLinejoin="round"
            d="M7 1.458.583 12.542h12.834L7 1.458Z"
        />
        <Path
            stroke={color}
            strokeLinecap="round"
            d="M7 10.208v.292m0-4.958.002 2.916"
        />
    </Svg>
)
export default WarningIcon
