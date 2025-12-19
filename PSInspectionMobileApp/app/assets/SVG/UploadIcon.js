import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

const UploadIcon = props => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} fill="none" {...props}>
    <Path
      fill={props.color ?? "#333"}
      fillRule="evenodd"
      d="M11.28 9.712a7.062 7.062 0 0 1 12.979 3.39 5.847 5.847 0 0 1 4.362 9.98 5.848 5.848 0 0 1-4.136 1.714H9.333a7.668 7.668 0 0 1-4.28-14.023 7.666 7.666 0 0 1 6.227-1.061Zm8.835 6.913a1.002 1.002 0 0 1-1.407.156L17 15.413V20a1 1 0 0 1-2 0v-4.587l-1.71 1.367a1.002 1.002 0 0 1-1.585-.503 1.002 1.002 0 0 1 .336-1.06l3.33-2.662a1 1 0 0 1 .62-.223h.012c.24 0 .458.085.63.227l3.326 2.658a1 1 0 0 1 .155 1.408Z"
      clipRule="evenodd"
    />
  </Svg>
);
export default UploadIcon;
