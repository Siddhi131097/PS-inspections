import React, {useContext, useEffect, useRef} from 'react';
import {Animated, View} from 'react-native';
import {Button, Divider, Text} from 'react-native-paper';

import {useSelector} from 'react-redux';
import {ApolloError, useMutation} from '@apollo/client';
import {useToast} from 'react-native-toast-notifications';

import createComponentStyles from './styles';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';

import EnterAddressForm from '../enterAddressForm';
import AddressLoading from '../addressLoading';
import ButtonLoading from '../buttonLoading';
import CustomButton from '../../../../shared/commonComponents/customButton';

export default function EnterAddressBottomSheet({
  handleChangeLocationPress,
  handleSheetChange,
  sheetIndex,
  id,
  mutation,
  getVariables,
  refetchQueries,
  onSuccess,
  Validation = false,
  isLoader = false,
}) {
  const address = useSelector(state => state.location.address);
  const isLoading = useSelector(state => state.location.isLoading);

  const toast = useToast();

  // Only call useMutation if mutation is provided!
  const [mutate, {loading}] = mutation ? useMutation(mutation, {refetchQueries}) : [null, {loading: false}];

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const animatedStyle = {
    opacity: fadeAnim,
    transform: [{translateY: slideAnim}],
  };

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const componentStyles = useThemedStyles(createComponentStyles);

  const {
    addressHeader,
    secondLineAddress,
    changeButton,
    changeButtonLabelStyle,
    dividerContainer,
    dividerColor,
    confirmAddressButton,
    confirmAddressButtonLabelStyle,
    enterYourAddress,
    flex1,
    firstLineAddress,
  } = componentStyles || {};

  const handleConfirmAddress = async () => {
    if (!mutation) {
      // No mutation, just call onSuccess directly with local address or empty data
      onSuccess({address});
      return;
    }
    try {
      const variables = getVariables({address});
      if (Validation) {
        const response = Validation(variables);
        if (response) {
          return;
        }
      }
      const response = await mutate({variables});
      if (response) onSuccess(response.data);
    } catch (error) {
      toast.show(error instanceof ApolloError ? error.message : 'Failed', {type: 'danger', placement: 'top'});
    }
  };

  useEffect(() => {
    // Reset animations
    fadeAnim.setValue(0);
    slideAnim.setValue(20);

    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [sheetIndex, fadeAnim, slideAnim]);

  const mainLoading = [loading, isLoader].some(Boolean);
  return (
    <>
      <View style={addressHeader}>
        <View style={[flex1]}>
          <Text variant="ttCommonsProSemiBoldMedium" style={firstLineAddress}>
            {address?.loc?.line1}
          </Text>
          <Text variant="ttCommonsProRegularMedium" style={secondLineAddress}>
            {address?.loc?.line2}
          </Text>
        </View>
        <View style={{flexDirection: 'row', gap: 10}}>
          <Button
            mode="outlined"
            style={changeButton}
            labelStyle={changeButtonLabelStyle}
            disabled={isLoading}
            onPress={() => {
              handleSheetChange(1);
            }}
            compact={true}>
            {'Address'}
          </Button>
          <Button
            mode="outlined"
            style={changeButton}
            labelStyle={changeButtonLabelStyle}
            onPress={handleChangeLocationPress}
            disabled={isLoading}
            compact={true}>
            {translations?.change}
          </Button>
        </View>
      </View>
      <View style={dividerContainer}>
        <Divider style={dividerColor} />
      </View>

      {sheetIndex === 0 && (
        <Animated.View style={animatedStyle}>
          <CustomButton
            title={translations?.confirmAddress}
            loading={mainLoading}
            onPress={handleConfirmAddress}
            style={confirmAddressButton}
            labelStyle={confirmAddressButtonLabelStyle}
          />
        </Animated.View>
      )}

      {sheetIndex === 1 && (
        <Animated.View style={[animatedStyle, flex1]}>
          <View>
            <Text variant="ttCommonsProSemiBoldMedium" style={enterYourAddress}>
              {translations?.enterYourAddress}
            </Text>
            <EnterAddressForm id={id} mutation={mutation} refetchQueries={refetchQueries} onSuccess={onSuccess} isLoader={isLoader}/>
          </View>
        </Animated.View>
      )}
    </>
  );
}
