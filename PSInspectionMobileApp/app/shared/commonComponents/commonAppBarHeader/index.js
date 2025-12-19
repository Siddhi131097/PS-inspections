import React from 'react';
import {Appbar} from 'react-native-paper';

import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

export default function CommonAppBarHeader({
  navigation,
  title,
  children,
  showShadow = false,
  showBackButton = true,
  handleBackNavigation,
  callback,
  disable = false,
}) {
  const componentStyles = useThemedStyles(createComponentStyles);

  const {header, titleStyle, appBarContentStyle, appBarShadow, paddingLeft, imageStyle} = componentStyles || {};

  const composeHeaderProps = {
    style: [header, showShadow ? appBarShadow : {}],
    statusBarHeight: 0,
    elevated: showShadow,
  };

  return (
    <Appbar.Header {...composeHeaderProps}>
      {showBackButton && (
        <Appbar.Action
          icon="arrow-left"
          disabled={disable}
          containerColor='transparent'
          onPress={() => {
            if (handleBackNavigation) {
              handleBackNavigation();
              return;
            } else {
              if (callback) {
                callback();
              } else {
                navigation.goBack();
              }
            }
          }}
        />
      )}
      {title && (
        <Appbar.Content
          title={title}
          titleStyle={titleStyle}
          style={[appBarContentStyle, !showBackButton && paddingLeft]}
        />
      )}
      {children}
    </Appbar.Header>
  );
}
