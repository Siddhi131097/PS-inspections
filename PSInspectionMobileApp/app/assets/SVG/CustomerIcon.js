import React from 'react';
import Svg, { Path } from 'react-native-svg';

const ICONS = {
  big: {
    width: 25,
    height: 28,
    defaultColor: '#009F4D',
    paths: [
      <Path
        key="1"
        d="M12.5 14c3.788 0 6.857-3.134 6.857-7s-3.07-7-6.857-7C8.713 0 5.643 3.134 5.643 7s3.07 7 6.857 7Zm5.132 1.783-2.56 10.467-1.715-7.438 1.714-3.062H9.93l1.714 3.063-1.714 7.437-2.561-10.467C3.548 15.969.5 19.157.5 23.1v2.275C.5 26.825 1.652 28 3.071 28H21.93c1.42 0 2.571-1.176 2.571-2.625V23.1c0-3.943-3.048-7.131-6.868-7.317Z"
      />,
    ],
  },
  small: {
    width: 13,
    height: 14,
    defaultColor: '#00A9E0',
    paths: [
      <Path
        key="1"
        d="M6.5 7c1.894 0 3.429-1.567 3.429-3.5S8.394 0 6.5 0 3.071 1.567 3.071 3.5 4.606 7 6.5 7Zm2.566.891-1.28 5.234-.857-3.719.857-1.531H5.214l.857 1.531-.857 3.719-1.28-5.234C2.024 7.984.5 9.58.5 11.55v1.137C.5 13.412 1.076 14 1.786 14h9.428c.71 0 1.286-.588 1.286-1.313V11.55c0-1.971-1.524-3.566-3.434-3.659Z"
      />,
    ],
  },
};

const CustomerIcon = ({ size = 'big', color, ...props }) => {
  const icon = ICONS[size] || ICONS.big;
  const fillColor = color ?? icon.defaultColor;

  const paths = icon.paths.map(path =>
    React.cloneElement(path, {
      ...path.props,
      fill: fillColor,
    })
  );

  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width={icon.width}
      height={icon.height}
      fill="none"
      style={{ marginTop: 3 }}
      {...props}
    >
      {paths}
    </Svg>
  );
};

export default CustomerIcon;
