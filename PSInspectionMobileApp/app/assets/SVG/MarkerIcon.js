import React from 'react';
import Svg, { Path } from 'react-native-svg';

const ICONS = {
  big: {
    width: 22,
    height: 22,
    paths: [
      <Path
        key="1"
        stroke="#AEAEB2"
        strokeWidth={1.5}
        d="M18.333 9.167c0 4.05-7.333 11-7.333 11s-7.333-6.95-7.333-11a7.333 7.333 0 1 1 14.666 0Z"
      />,
      <Path
        key="2"
        stroke="#AEAEB2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M11 10.083a.917.917 0 1 0 0-1.833.917.917 0 0 0 0 1.833Z"
      />,
    ],
  },
  medium: {
    width: 18,
    height: 21,
    paths: [
      <Path key="1" fill="#333" d="M5.75 8.884a3.25 3.25 0 1 1 6.5 0 3.25 3.25 0 0 1-6.5 0Z" />,
      <Path
        key="2"
        fill="#333"
        fillRule="evenodd"
        d="M.774 7.76A8.04 8.04 0 0 1 8.784.385h.432a8.04 8.04 0 0 1 8.01 7.377 8.7 8.7 0 0 1-1.933 6.217L10.5 19.84a1.938 1.938 0 0 1-3 0l-4.792-5.862A8.7 8.7 0 0 1 .774 7.76ZM9 4.135a4.75 4.75 0 1 0 0 9.5 4.75 4.75 0 0 0 0-9.5Z"
        clipRule="evenodd"
      />,
    ],
  },
  small: {
    width: 12,
    height: 14,
    paths: [
      <Path key="1" fill="#333" d="M3.833 5.667a2.167 2.167 0 1 1 4.334 0 2.167 2.167 0 0 1-4.334 0Z" />,
      <Path
        key="2"
        fill="#333"
        fillRule="evenodd"
        d="M.516 4.918A5.36 5.36 0 0 1 5.856 0h.288a5.36 5.36 0 0 1 5.34 4.918 5.8 5.8 0 0 1-1.289 4.145L7 12.97a1.291 1.291 0 0 1-2 0L1.805 9.063A5.8 5.8 0 0 1 .516 4.918ZM6 2.5a3.167 3.167 0 1 0 0 6.333A3.167 3.167 0 0 0 6 2.5Z"
        clipRule="evenodd"
      />,
    ],
  },
};

const MarkerIcon = ({ size = 'big', color, ...props }) => {
  const icon = ICONS[size] || ICONS.big;

  const coloredPaths = icon.paths.map(path =>
    React.cloneElement(path, {
      ...path.props,
      stroke: path.props.stroke ? color ?? path.props.stroke : undefined,
      fill: path.props.fill ? color ?? path.props.fill : undefined,
    })
  );

  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width={icon.width}
      height={icon.height}
      fill="none"
      {...props}
    >
      {coloredPaths}
    </Svg>
  );
};

export default MarkerIcon;
