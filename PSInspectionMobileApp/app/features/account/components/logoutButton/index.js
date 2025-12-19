import React, {useRef} from 'react';
import {List, useTheme} from 'react-native-paper';
import {useSelector} from 'react-redux';

import {Logout, RightArrow} from '../icons';
import createComponentStyles from './styles';
import ConfirmationBottomSheet from './component/ConfirmationBottomSheet';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';

const LOGOUT_ITEM = {
  title: 'logout',
  leftIcon: Logout,
  rightIcon: RightArrow,
};

export default function LogoutButton({titleStyle, listStyle, onLogout}) {
  const bottomSheetModalRef = useRef(null);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const componentStyles = useThemedStyles(createComponentStyles);
  const theme = useTheme();

  const {iconStyle} = componentStyles;

  const renderIcon = icon => props => <List.Icon {...props} icon={icon} style={iconStyle} />;

  return (
    <>
      <List.Item
        title={translations?.[LOGOUT_ITEM.title]}
        left={renderIcon(LOGOUT_ITEM.leftIcon)}
        right={renderIcon(LOGOUT_ITEM.rightIcon)}
        titleStyle={[titleStyle, { color: theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor }]}
        style={listStyle}
        onPress={() => bottomSheetModalRef.current?.present()}
      />

      <ConfirmationBottomSheet ref={bottomSheetModalRef} onConfirm={onLogout} />
    </>
  );
}
