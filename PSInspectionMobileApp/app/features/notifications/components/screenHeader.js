import React from 'react';

import VerticalDotsMenu from '../../../shared/commonComponents/verticalDotsMenu';
import MarkAsReadIcon from '../../../assets/SVG/MarkAsReadIcon';
import TrashIcon from '../../../assets/SVG/TrashIcon';
import CommonAppBarHeader from '../../../shared/commonComponents/commonAppBarHeader';
import { useSelector } from 'react-redux';
import { View } from 'react-native';


export default function ScreenHeader({ navigation, callback }) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations =  rawTranslations[appLanguage];
  
  const VERTICAL_MENU_ITEMS = [
    {id: 1, title: 'markAllAsRead', color: 'teal', icon: MarkAsReadIcon,callBack: () => callback()},
    // {id: 2, title: 'clearAll', color: 'red', icon: TrashIcon,callBack : () => deleteAllCallback()},
  ];
  return (
    <CommonAppBarHeader navigation={navigation} title={translations?.notifications} >
      <VerticalDotsMenu items={VERTICAL_MENU_ITEMS} iconSize={20} />
    </CommonAppBarHeader>
  );
}
