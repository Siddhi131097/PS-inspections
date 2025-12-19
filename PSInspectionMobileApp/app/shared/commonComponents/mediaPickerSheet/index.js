import React, { useCallback, useMemo, useRef } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import CameraIcon from '../../../assets/SVG/CameraIcon';
import VideoIcon from '../../../assets/SVG/VideoIcon';
import CustomBottomSheetModal from '../customBottomSheetModal';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import componentStyle from '../../../features/job-completion/component/style';
import { useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';

const MediaPickerSheet = ({ sheetRef, onTakePhoto, onTakeVideo, onClose }) => {
  const styles = useThemedStyles(componentStyle);
  const theme = useTheme();
  
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  return (
    <CustomBottomSheetModal ref={sheetRef} withBottomSheetView={true}>
      <View style={{padding: 0,gap: 20}}>
        <TouchableOpacity
          onPress={onTakePhoto}
          style={{flexDirection:'row',gap: 10,alignItems:'center'}}>
          <CameraIcon color={theme.colors.blackColor} />
          <Text style={[styles.captureText,{color:theme.colors.blackColor}]}>{translations?.takePhotos}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onTakeVideo} style={{flexDirection: 'row', gap: 10,alignItems:'center'}}>
          <VideoIcon color={theme.colors.blackColor}/>
          <Text style={[styles.captureText,{color:theme.colors.blackColor}]}>Take Video</Text>
        </TouchableOpacity>
      </View>
    </CustomBottomSheetModal>
  );
};

export default MediaPickerSheet;
