import React from 'react';
import Svg, {
  Path,
  Defs,
  Filter,
  FeFlood,
  FeColorMatrix,
  FeOffset,
  FeGaussianBlur,
  FeComposite,
  FeBlend,
  G,
} from 'react-native-svg';

const ICONS = {
  big: {
    width: 36,
    height: 38,
    paths: [
      <Path
        key="1"
        d="M14.0317 14.7631C14.0317 12.3032 16.0258 10.3091 18.4857 10.3091C20.9455 10.3091 22.9396 12.3032 22.9396 14.7631C22.9396 17.2229 20.9455 19.2171 18.4857 19.2171C16.0258 19.2171 14.0317 17.2229 14.0317 14.7631Z"
      />,
      <Path
        key="2"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.21173 13.2246C7.68267 7.51128 12.457 3.11426 18.1897 3.11426H18.7817C24.5144 3.11426 29.2888 7.51128 29.7597 13.2246C30.0133 16.3007 29.0631 19.3552 27.1093 21.7446L20.5406 29.7779C19.4786 31.0768 17.4929 31.0768 16.4308 29.7779L9.86215 21.7446C7.90836 19.3552 6.95817 16.3007 7.21173 13.2246ZM18.4857 8.25345C14.8905 8.25345 11.976 11.1679 11.976 14.7631C11.976 18.3583 14.8905 21.2727 18.4857 21.2727C22.0809 21.2727 24.9953 18.3583 24.9953 14.7631C24.9953 11.1679 22.0809 8.25345 18.4857 8.25345Z"
      />,
    ],
  },
};

const BlueMarkerIcon = ({ size = 'big', color = '#00A9E0', borderColor = 'white', ...props }) => {
  const icon = ICONS[size] || ICONS.big;

  const coloredPaths = icon.paths.map((path, index) =>
    React.cloneElement(path, {
      ...path.props,
      fill: color,            // Always use the passed color for fill
      stroke: borderColor,    // Always use white (or custom) for stroke
      strokeWidth: 1,         // Make sure stroke is visible
    })
  );

  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width={icon.width}
      height={icon.height}
      viewBox="0 0 36 38"
      fill="none"
      {...props}
    >
      <Defs>
        <Filter
          id="filter0_d_2815_88"
          x="2.67143"
          y="0.614258"
          width="31.6286"
          height="36.6377"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <FeFlood floodOpacity="0" result="BackgroundImageFix" />
          <FeColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <FeOffset dy="2" />
          <FeGaussianBlur stdDeviation="2" />
          <FeComposite in2="hardAlpha" operator="out" />
          <FeColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
          />
          <FeBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_2815_88" />
          <FeBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_2815_88" result="shape" />
        </Filter>
      </Defs>
      <G filter="url(#filter0_d_2815_88)">{coloredPaths}</G>
    </Svg>
  );
};

export default BlueMarkerIcon;
