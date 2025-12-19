import React, {forwardRef, useCallback, useImperativeHandle, useRef} from 'react';

import {BottomSheetBackdrop, BottomSheetModal, BottomSheetView} from '@gorhom/bottom-sheet';

import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyle from './styles';

const CustomBottomSheetModal = forwardRef(
  (
    {
      children,
      showBackDrop = true,
      enableDynamicSizing = true,
      enablePanDownToClose = true,
      applyHorizontalPadding = true,
      applyPaddingBottom = true,
      onDismiss = () => {},
      snapPoints = ['70%'],
      onChange = () => {},
      withBottomSheetView = false,
    },
    ref,
  ) => {
    // * INFO: withBottomSheetView : Added this prop because FlatList not rendering properly in BottomSheetView
    const bottomSheetModalRef = useRef(null);
    const backdropPressBehavior = 'close';

    useImperativeHandle(ref, () => ({
      present: () => bottomSheetModalRef.current?.present(),
      dismiss: () => bottomSheetModalRef.current?.dismiss(),
      snapToIndex: index => bottomSheetModalRef.current?.snapToIndex(index),
    }));

    const componentStyles = useThemedStyles(createComponentStyle);
    const {
      bottomSheetModal,
      handleIndicator,
      bottomSheetView,
      sheetContainerShadow,
      bottomSheetViewHorizontalPadding,
      applyPaddingBottomToView,
    } = componentStyles || {};

    const renderBackdrop = useCallback(
      props => {
        if (showBackDrop) {
          return (
            <BottomSheetBackdrop
              {...props}
              disappearsOnIndex={-1}
              appearsOnIndex={0}
              opacity={0.5}
              enableTouchThrough={false}
              pressBehavior={backdropPressBehavior}
            />
          );
        } else {
          return null;
        }
      },
      [showBackDrop],
    );

    const composeProps = {
      ...(!enableDynamicSizing ? {snapPoints: snapPoints} : {}),
    };

    return (
      <BottomSheetModal
        ref={bottomSheetModalRef}
        onChange={onChange}
        backdropComponent={renderBackdrop}
        index={0}
        handleIndicatorStyle={handleIndicator}
        backgroundStyle={bottomSheetModal}
        enablePanDownToClose={enablePanDownToClose}
        enableDynamicSizing={enableDynamicSizing}
        onDismiss={onDismiss}
        style={sheetContainerShadow}
        {...composeProps}>
        {withBottomSheetView ? (
          <BottomSheetView
            style={[
              bottomSheetView,
              applyHorizontalPadding ? bottomSheetViewHorizontalPadding : {},
              applyPaddingBottom ? applyPaddingBottomToView : {},
            ]}>
            {children}
          </BottomSheetView>
        ) : (
          <>{children}</>
        )}
      </BottomSheetModal>
    );
  },
);

export default CustomBottomSheetModal;
