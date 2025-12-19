import {MD3LightTheme} from 'react-native-paper';

const FONT_WEIGHT_MAP = {
  thin: '100',
  extraLight: '200',
  light: '300',
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
  extraBold: '800',
  black: '900',
};

const FONT_FAMILY_COLLECTION = {
  centuryGothicPaneuropean: {
    thin: 'CenturyGothicPaneuropeanThin',
    light: 'CenturyGothicPaneuropeanLight',
    regular: 'CenturyGothicPaneuropeanRegular',
    semiBold: 'CenturyGothicPaneuropeanSemiBold',
    bold: 'CenturyGothicPaneuropeanBold',
    extraBold: 'CenturyGothicPaneuropeanExtraBold',
    black: 'CenturyGothicPaneuropeanBlack',
  },
  ttCommonsPro: {
    thin: 'TTCommonsProTrialThin',
    regular: 'TTCommonsProTrialNormal',
    medium: 'TTCommonsProTrialMedium',
    bold: 'TTCommonsProTrialBold',
    semiBold: 'TTCommonsProTrialSemiBold',
    light: 'TTCommonsProTrialLight',
  },
};

const CENTURY_GOTHIC_FONT_STYLES = {
  thin: {
    fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.thin,
    fontWeight: FONT_WEIGHT_MAP.thin,
  },
  light: {
    fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.light,
    fontWeight: FONT_WEIGHT_MAP.light,
  },
  regular: {
    fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.regular,
    fontWeight: FONT_WEIGHT_MAP.regular,
  },
  semiBold: {
    fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.semiBold,
    fontWeight: FONT_WEIGHT_MAP.semiBold,
  },
  bold: {
    fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.bold,
    fontWeight: FONT_WEIGHT_MAP.bold,
  },
  extraBold: {
    fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.extraBold,
    fontWeight: FONT_WEIGHT_MAP.extraBold,
  },
  black: {
    fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.black,
    fontWeight: FONT_WEIGHT_MAP.black,
  },
};

const TT_COMMONS_PRO_FONT_STYLES = {
  thin: {
    fontFamily: FONT_FAMILY_COLLECTION.ttCommonsPro.thin,
    fontWeight: FONT_WEIGHT_MAP.thin,
  },
  regular: {
    fontFamily: FONT_FAMILY_COLLECTION.ttCommonsPro.regular,
    fontWeight: FONT_WEIGHT_MAP.regular,
  },
  medium: {
    fontFamily: FONT_FAMILY_COLLECTION.ttCommonsPro.medium,
    fontWeight: FONT_WEIGHT_MAP.medium,
  },
  semiBold: {
    fontFamily: FONT_FAMILY_COLLECTION.ttCommonsPro.semiBold,
    fontWeight: FONT_WEIGHT_MAP.semiBold,
  },
  bold: {
    fontFamily: FONT_FAMILY_COLLECTION.ttCommonsPro.bold,
    fontWeight: FONT_WEIGHT_MAP.bold,
  },
  light: {
    fontFamily: FONT_FAMILY_COLLECTION.ttCommonsPro.light,
    fontWeight: FONT_WEIGHT_MAP.light,
  },
};

const TT_COMMONS_PRO_SEMI_BOLD_EXTRA_LARGE = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontFamily,
  fontSize: 25,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontWeight,
  letterSpacing: 0,
  lineHeight: 25,
};

const TT_COMMONS_PRO_SEMI_BOLD_LARGE = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontFamily,
  fontSize: 20,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontWeight,
  letterSpacing: 0,
  lineHeight: 25,
};

const TT_COMMONS_PRO_SEMI_MEDIUM = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontFamily,
  fontSize: 18,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontWeight,
  letterSpacing: 0,
  lineHeight: 23,
};

const TT_COMMONS_PRO_SEMI_NORMAL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.medium.fontFamily,
  fontSize: 18,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.medium.fontWeight,
  letterSpacing: 0,
  lineHeight: 23,
};

const TT_COMMONS_PRO_SEMI_BOLD_NORMAL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontFamily,
  fontSize: 16,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.semiBold.fontWeight,
  letterSpacing: 0,
  lineHeight: 18,
};

const TT_COMMONS_PRO_BOLD_NORMAL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.bold.fontFamily,
  fontSize: 16,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.bold.fontWeight,
  letterSpacing: 0,
  lineHeight: 18,
};

const TT_COMMONS_PRO_MEDIUM_LARGE = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.medium.fontFamily,
  fontSize: 16,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.medium.fontWeight,
  letterSpacing: 0,
  lineHeight: 20,
};

const TT_COMMONS_PRO_MEDIUM_EXTRA_LARGE = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.medium.fontFamily,
  fontSize: 20,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.medium.fontWeight,
  letterSpacing: 0,
  lineHeight: 25,
};

const TT_COMMONS_PRO_MEDIUM_SMALL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.medium.fontFamily,
  fontSize: 14,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.medium.fontWeight,
  letterSpacing: 0,
  lineHeight: 18,
};

const TT_COMMONS_PRO_MEDIUM_NORMAL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.medium.fontFamily,
  fontSize: 16,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.medium.fontWeight,
  letterSpacing: 0,
  lineHeight: 16,
};

const TT_COMMONS_PRO_THIN_SMALL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.thin.fontFamily,
  fontSize: 14,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.thin.fontWeight,
  letterSpacing: 0,
  lineHeight: 18,
};

const TT_COMMONS_PRO_THIN_EXTRA_SMALL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.thin.fontFamily,
  fontSize: 10,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.thin.fontWeight,
  letterSpacing: 0,
  lineHeight: 13,
};

const TT_COMMONS_PRO_REGULAR_EXTRA_LARGE = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.regular.fontFamily,
  fontSize: 18,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.regular.fontWeight,
  letterSpacing: 0,
  lineHeight: 24, // Change line height to 24 from 18 because text are clipping from the bottom in the UI,
};

const TT_COMMONS_PRO_REGULAR_LARGE = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.regular.fontFamily,
  fontSize: 16,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.regular.fontWeight,
  letterSpacing: 0,
  lineHeight: 20,
};

const TT_COMMONS_PRO_REGULAR_MEDIUM = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.regular.fontFamily,
  fontSize: 14,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.regular.fontWeight,
  letterSpacing: 0,
  lineHeight: 18,
};

const TT_COMMONS_PRO_SEMI_BOLD_MEDIUM = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.bold.fontFamily,
  fontSize: 14,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.bold.fontWeight,
  letterSpacing: 0,
  lineHeight: 18,
};

const TT_COMMONS_PRO_REGULAR_SMALL = {
  ...MD3LightTheme.fonts.bodySmall,
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.regular.fontFamily,
  letterSpacing: 0,
};

const TT_COMMONS_PRO_LIGHT_NORMAL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.light.fontFamily,
  fontSize: 16,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.light.fontWeight,
  letterSpacing: 0,
  lineHeight: 20,
};

const TT_COMMONS_PRO_LIGHT_SMALL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.light.fontFamily,
  fontSize: 14,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.light.fontWeight,
  letterSpacing: 0,
  lineHeight: 14,
};

const TT_COMMONS_PRO_LIGHT_EXTRA_SMALL = {
  fontFamily: TT_COMMONS_PRO_FONT_STYLES.light.fontFamily,
  fontSize: 10,
  fontWeight: TT_COMMONS_PRO_FONT_STYLES.light.fontWeight,
  letterSpacing: 0,
  lineHeight: 10,
};

const CENTURY_GOTHIC_BOLD_EXTRA_LARGE = {
  fontFamily: FONT_FAMILY_COLLECTION.centuryGothicPaneuropean.bold,
  fontSize: 40,
  fontWeight: FONT_WEIGHT_MAP.bold,
  lineHeight: 43,
  letterSpacing: 0,
};

export const fontConfig = {
  web: {
    ...CENTURY_GOTHIC_FONT_STYLES,
    ...TT_COMMONS_PRO_FONT_STYLES,
  },
  ios: {
    ...CENTURY_GOTHIC_FONT_STYLES,
    ...TT_COMMONS_PRO_FONT_STYLES,
  },
  android: {
    ...CENTURY_GOTHIC_FONT_STYLES,
    ...TT_COMMONS_PRO_FONT_STYLES,
  },
  ttCommonsProSemiBoldExtraLarge: TT_COMMONS_PRO_SEMI_BOLD_EXTRA_LARGE,
  ttCommonsProSemiBoldLarge: TT_COMMONS_PRO_SEMI_BOLD_LARGE,
  ttCommonsProSemiBoldMedium: TT_COMMONS_PRO_SEMI_BOLD_MEDIUM,
  ttCommonsProSemiBoldNormal: TT_COMMONS_PRO_SEMI_BOLD_NORMAL,
  ttCommonsProBoldNormal:TT_COMMONS_PRO_BOLD_NORMAL,
  ttCommonsProSemiNormal: TT_COMMONS_PRO_SEMI_NORMAL,
  ttCommonsProSemiMedium:TT_COMMONS_PRO_SEMI_MEDIUM,
  ttCommonsProThinSmall: TT_COMMONS_PRO_THIN_SMALL,
  ttCommonsProMediumExtraLarge: TT_COMMONS_PRO_MEDIUM_EXTRA_LARGE,
  ttCommonsProMediumLarge: TT_COMMONS_PRO_MEDIUM_LARGE,
  ttCommonsProMediumSmall: TT_COMMONS_PRO_MEDIUM_SMALL,
  ttCommonsProMediumNormal: TT_COMMONS_PRO_MEDIUM_NORMAL,
  ttCommonsProRegularSmall: TT_COMMONS_PRO_REGULAR_SMALL,
  ttCommonsProRegularMedium: TT_COMMONS_PRO_REGULAR_MEDIUM,
  ttCommonsProRegularLarge: TT_COMMONS_PRO_REGULAR_LARGE,
  ttCommonsProRegularExtraLarge: TT_COMMONS_PRO_REGULAR_EXTRA_LARGE,
  ttCommonsProThinExtraSmall: TT_COMMONS_PRO_THIN_EXTRA_SMALL,
  ttCommonsProLightNormal: TT_COMMONS_PRO_LIGHT_NORMAL,
  ttCommonsProLightSmall: TT_COMMONS_PRO_LIGHT_SMALL,
  ttCommonsProLightExtraSmall: TT_COMMONS_PRO_LIGHT_EXTRA_SMALL,
  centuryGothicBoldExtraLarge: CENTURY_GOTHIC_BOLD_EXTRA_LARGE,
};
