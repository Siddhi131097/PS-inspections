import {getAdjustedStyles} from '../helper/function';

export const defaultFontSize = {
  smallest: getAdjustedStyles(10),
  extraSmall: getAdjustedStyles(12),
  mediumSmall: getAdjustedStyles(13),
  small: getAdjustedStyles(14),
  medium: getAdjustedStyles(15),
  large: getAdjustedStyles(16),
  mediumLarge: getAdjustedStyles(18),
  extraLarge: getAdjustedStyles(20),
  title: getAdjustedStyles(22),
  mediumTitle: getAdjustedStyles(24),
  largeTitle: getAdjustedStyles(27),
  smallLargeTitle: getAdjustedStyles(32),
  mediumLargeTitle: getAdjustedStyles(36),
  extraLargeTitle: getAdjustedStyles(40),
};

export const defaultFontWeight = {
  xlight: '200',
  light: '300',
  thin: '400',
  medium: '500',
  large: '600',
  bold: '700',
};

export const defaultFontFamily = {
  centuryGothicPaneuropeanBlack: 'CenturyGothicPaneuropeanBlack',
  centuryGothicPaneuropeanBold: 'CenturyGothicPaneuropeanBold',
  centuryGothicPaneuropeanExtraBold: 'CenturyGothicPaneuropeanExtraBold',
  centuryGothicPaneuropeanLight: 'CenturyGothicPaneuropeanLight',
  centuryGothicPaneuropeanRegular: 'CenturyGothicPaneuropeanRegular',
  centuryGothicPaneuropeanSemiBold: 'CenturyGothicPaneuropeanSemiBold',
  centuryGothicPaneuropeanThin: 'CenturyGothicPaneuropeanThin',
  tTCommonsProTrialBold: 'TTCommonsProTrialBold',
  tTCommonsProTrialMedium: 'TTCommonsProTrialMedium',
  tTCommonsProTrialNormal: 'TTCommonsProTrialNormal',
  tTCommonsProTrialRegular: 'TTCommonsProTrialRegular',
  tTCommonsProTrialThin: 'TTCommonsProTrialThin',
  tTCommonsProTrialSemiBold: 'TTCommonsProTrialSemiBold',
};
