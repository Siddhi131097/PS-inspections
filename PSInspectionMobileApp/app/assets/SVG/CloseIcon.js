import { useTheme } from "react-native-paper";
import Svg, { Path } from "react-native-svg";

const CloseIcon = props => {
  const theme = useTheme();

  return (
    <Svg width={10} height={10} fill="none" {...props}>
      <Path
        fill={theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor}
        d="M6.972 2.084a.668.668 0 1 1 .944.944L5.96 4.985a.028.028 0 0 0 0 .04L7.916 6.98a.668.668 0 1 1-.944.944L5.015 5.97a.028.028 0 0 0-.04 0L3.02 7.925a.668.668 0 1 1-.945-.944l1.957-1.957a.028.028 0 0 0 0-.039L2.074 3.028a.668.668 0 0 1 .945-.944L4.975 4.04a.028.028 0 0 0 .03.007.028.028 0 0 0 .01-.007l1.957-1.956Z"
      />
    </Svg>
  );
};

export default CloseIcon;