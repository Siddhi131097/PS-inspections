import React, {Fragment, useState} from 'react';
import {Divider, IconButton, Menu} from 'react-native-paper';

import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import {useSelector} from 'react-redux';

export default function VerticalDotsMenu({items = [], iconSize = 16}) {
  const [visible, setVisible] = useState(false);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);

  const {menuContentStyle, menuItemTitleStyle, redTitleColor, tealTextColor, verticalButtonStyle} =
    componentStyles || {};

  const handleClose = () => setVisible(false);

  return (
    <Menu
      anchorPosition="bottom"
      mode="elevated"
      visible={visible}
      onDismiss={handleClose}
      contentStyle={menuContentStyle}
      anchor={
        <IconButton icon="dots-vertical" size={iconSize} onPress={() => setVisible(true)} style={verticalButtonStyle} containerColor='transparent'/>
      }
      elevation="2">
      {items.map(({id, title, icon, color = 'teal', callBack = () => {}, style}, idx) => (
        <Fragment key={id}>
          <Menu.Item
            onPress={() => {
              callBack();
              handleClose();
            }}
            title={translations?.[title]}
            leadingIcon={icon}
            titleStyle={[menuItemTitleStyle, color === 'teal' ? tealTextColor : redTitleColor, style]}
          />
          {idx < items.length - 1 && <Divider />}
        </Fragment>
      ))}
    </Menu>
  );
}
