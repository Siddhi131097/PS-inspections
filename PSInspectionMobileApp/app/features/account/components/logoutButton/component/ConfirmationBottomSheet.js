import React, {forwardRef} from 'react';
import {View} from 'react-native';
import {Button} from 'react-native-paper';
import {useSelector} from 'react-redux';

import createComponentStyles from '../styles';
import CustomBottomSheetModal from '../../../../../shared/commonComponents/customBottomSheetModal';
import useThemedStyles from '../../../../../shared/utils/theme/useThemedStyles';
import BottomSheetHeader from '../../../../../shared/commonComponents/bottomSheetHeader';

const ConfirmationBottomSheet = forwardRef((props, ref) => {
  const componentStyles = useThemedStyles(createComponentStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {
    bottomSheetActionButtonsContainer,
    actionButton,
    buttonFontStyle,
    outlineButtonBorder,
    bottomSheetMainContainer,
    buttonContentStyle,
  } = componentStyles;

  const handleCancel = () => ref?.current?.dismiss();

  return (
    <CustomBottomSheetModal ref={ref} withBottomSheetView={true}>
      <View style={bottomSheetMainContainer}>
        <BottomSheetHeader
          title={props.title ?? translations?.logout}
          subText={props.subTitle ?? translations?.logoutConfirmationMessage}
        />

        <View style={bottomSheetActionButtonsContainer}>
          <Button
            mode="contained"
            style={actionButton}
            contentStyle={buttonContentStyle}
            onPress={handleCancel}
            labelStyle={buttonFontStyle}
            compact={true}>
            {translations?.cancel}
          </Button>

          <Button
            mode="outlined"
            style={[actionButton, outlineButtonBorder]}
            contentStyle={buttonContentStyle}
            onPress={props.onConfirm}
            labelStyle={buttonFontStyle}
            compact={true}>
            {props.buttonText ?? translations?.yesLogout}
          </Button>
        </View>
      </View>
    </CustomBottomSheetModal>
  );
});

export default ConfirmationBottomSheet;
