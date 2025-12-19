import React, {useEffect, useRef, useState} from 'react';
import {TouchableOpacity, Text, View, StyleSheet, Alert} from 'react-native';
import {Button, Icon, useTheme} from 'react-native-paper';
import {useMutation} from '@apollo/client';

import CustomStatusSwitch from './customSwitch';
import CustomerIcon from '../../../assets/SVG/CustomerIcon';
import CompanyIcon from '../../../assets/SVG/CompanyIcon';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import LoadingScreen from '../../../shared/commonComponents/loadingScreen';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import {
  useUpdateCompanyCustomerMutation,
  useUpdateContractorMutation,
  useUpdateIndividualCustomerMutation,
  useUpdateInspectorMutation,
} from '../../../shared/api/simproServices';
import {useSendEmailMutation, useSendNotificationMutation} from '../../../shared/api/authServices';
import ConfirmationBottomSheet from '../../account/components/logoutButton/component/ConfirmationBottomSheet';
import {useSelector} from 'react-redux';
import {safeFirst} from '../../../shared/utils/helper/safeArrayAccess';
import {localDateString} from '../../../shared/utils/helper/function';
import { SUPPORT_EMAIL } from '../../../shared/config';
import { useToast } from 'react-native-toast-notifications';

const UserListItem = ({user, type, onPress, onToggleStatus}) => {
  const theme = useTheme();
  const toast = useToast();
  const styles = useThemedStyles(mainStyle);
  const bottomSheetModalRef = useRef(null);

  // Initial active status
  const [toggle, setToggle] = useState(user?.profile?.status === 'active');
  const [confirmVisible, setConfirmVisible] = useState(false);

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  // Auto-update toggle when status from parent changes
  useEffect(() => {
    setToggle(user?.profile?.status === 'active');
  }, [user?.profile?.status]);

  // GraphQL mutation to update user status
  const [updateUserInDBMutation, {loading: updateUserLoader}] = useMutation(AllGraphqlConstant.UPDATE_USER);
  const [updateInspectorInSimproMutation, {isLoading: updateInspectorLoading}] = useUpdateInspectorMutation();
  const [updateContractorInSimproMutation, {isLoading: updateContractorLoading}] = useUpdateContractorMutation();
  
  const [updateIndividualCustomer, {isLoading: individualCustomerLoading}] = useUpdateIndividualCustomerMutation();
  const [updateCompanyCustomer, {isLoading: customerUpdateLoading}] = useUpdateCompanyCustomerMutation();
  const [sendNotification, {isLoading: SendNotificationLoading}] = useSendNotificationMutation(); // TODO: Uncomment when notifications are needed
  const [sendEmail, {isLoading: loginLoading}] = useSendEmailMutation();

  const isLoading = [
    updateUserLoader,
    updateInspectorLoading,
    individualCustomerLoading,
    customerUpdateLoading,
    SendNotificationLoading,
    updateContractorLoading
  ].some(Boolean);

  // User type checks
  const isCustomer = type === 'customer';
  const isInspector = type === 'inspector';
  const userType = user?.profile?.customerType?.toLowerCase() || 'individual';
  const isIndividual = userType === 'individual';
  const isContractor = user?.profile?.externalRole === "contractor";

  const isPendingStatus = isInspector && (user?.profile?.status !== 'active' || user?.profile?.status === 'pending');

  const rating = safeFirst(user?.reviewRatingData)?.rating || 0;
  const label = toggle ? 'Active' : 'Suspended';
  const color = toggle ? '#0B9444' : '#C62828';

  const userName = user?.profile?.firstName || user?.profile?.lastName ? `${user?.profile?.firstName ?? ""} ${user?.profile?.lastName ?? ""}` : user?.profile?.name ?? "";
  const companyName = userName ? userName : user?.companyData?.name ?? user?.company?.name

  const handleSuspentionMail = async currentLabel => {
    try {
      let supportEmail = SUPPORT_EMAIL;

      let response = await sendEmail({
        email: safeFirst(user?.emails)?.address,
        params: {
          name: `${companyName}`,
          date: localDateString(new Date()),
          supportEmail: supportEmail,
          isSuspended: currentLabel !== 'Suspension' ? true : false,
        },
        identifier: 'account.status.update',
      }).unwrap();

      if (response.status === 'ok') {
        return true;
      }
    } catch (error) {
      throw error;
    }
  };

  // API call to update user status in DB
  const updateUserStatus = async newStatus => {
    bottomSheetModalRef.current?.dismiss();
    try {
      const queryVariable = {
        id: user?._id,
        updates: {
          profile_UPDATE: {
            status: newStatus,
          },
        },
      };

      const simproPayload = {
        inspectorId: user?.profile?.externalInspectorId,
        requestBody: {
          Archived: toggle,
        },
      };

      if (isCustomer && (label === 'Suspended' || label === 'Active')) {
        if (isIndividual) {
          await updateIndividualCustomer({
            customerID: user?.profile?.externalCustomerId,
            body: simproPayload.requestBody,
          }).unwrap();
        } else {
          await updateCompanyCustomer({
            customerID: user?.profile?.externalCustomerId,
            body: simproPayload.requestBody,
          }).unwrap();
        }
      }

      if (!isCustomer && (label === 'Suspended' || label === 'Active')) {
        if(isContractor){
          await updateContractorInSimproMutation(simproPayload).unwrap();
        }else{
          await updateInspectorInSimproMutation(simproPayload).unwrap();
        }
      }

      await updateUserInDBMutation({variables: queryVariable});
      setToggle(newStatus === 'active'); // Update local toggle
      let currentLabel;
      if (label === 'Active') {
        currentLabel = 'Activation';
      } else {
        currentLabel = 'Suspension';
      }
      const payload = {
        notificationFor: 'handleUserActivationOrSuspension',
        data: { notificationName: "userActivationOrSuspension", userId: user?._id },
      };
      handleSuspentionMail(currentLabel);
      // await sendNotification(payload).unwrap();
      onToggleStatus?.(user); // Notify parent if needed
    } catch (error) {
      const message = isCustomer ? "Customer does not exist." : "Contractor does not exist."
      const firstError = safeFirst(error?.data?.errors);
      toast.show(firstError?.message ??  message, { type: 'danger' })
    }
  };

  // Handle toggle change with confirmation for suspension
  const handleSwitchChange = e => {
    e?.stopPropagation?.();
    const newStatus = toggle ? 'suspended' : 'active';
    if (newStatus === 'suspended') {
      bottomSheetModalRef.current?.present();
    } else {
      updateUserStatus(newStatus);
    }
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <>
      <TouchableOpacity onPress={() => onPress(user._id, userType)} style={styles.card}>
        <View style={styles.mainContainer}>
          {/* Main row: name, icons, rating */}
          <View style={[styles.main, isPendingStatus && styles.flexBox]}>
            {/* Full name */}
            <Text style={styles.name}>
              {companyName ?? 'User Name'}
            </Text>

            {/* Customer / Company type */}
            {isCustomer && (
              <View style={styles.typeRow}>
                {isIndividual ? (
                  <CustomerIcon size="small" />
                ) : (
                  <CompanyIcon size="small" color={theme.colors.primary} />
                )}
                <Text style={[styles.userType, {color: isIndividual ? '#2176FF' : '#0B9444'}]}>{userType}</Text>
              </View>
            )}

            {/* Rating (only for inspectors) */}
            {isInspector && (
              <View style={styles.ratingRow}>
                {[...Array(5)].map((_, idx) => (
                  <Icon key={idx} source={rating >= idx + 1 ? 'star' : 'star-outline'} size={16} color="#f5c518" />
                ))}
                <Text style={styles.ratingText}>({rating.toFixed(1)})</Text>
              </View>
            )}
          </View>

          {/* Approve Button for Pending Inspectors */}
          {isPendingStatus && (
            <Button mode="outlined" style={styles.buttonStyle} onPress={() => onPress(user._id, userType)}>
              {translations?.approveInspector}
            </Button>
          )}
        </View>

        {/* Status Switch (only when not pending) */}
        {!isPendingStatus && (
          <View style={styles.statusContainer}>
            <CustomStatusSwitch value={toggle} onValueChange={handleSwitchChange}>
              <Text style={[styles.label, { color }]}>{label}</Text>
            </CustomStatusSwitch>
          </View>
        )}
      </TouchableOpacity>

      <ConfirmationBottomSheet
        ref={bottomSheetModalRef}
        title={translations?.confirmSuspension}
        subTitle={`Are you sure you want to suspend ${companyName}?`}
        buttonText={translations?.suspend ?? "Suspend"}
        onConfirm={() => updateUserStatus('suspended')}
      />
    </>
  );
};

// Styles
const mainStyle = theme =>
  StyleSheet.create({
    card: {
      padding: 16,
      marginBottom: 12,
      borderRadius: 8,
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      shadowColor: '#00000010',
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 2,
      borderWidth: 1,
      borderColor: theme.dark ? theme.colors.whiteColor : "#00000012"
    },
    name: {
      ...theme.fonts.ttCommonsProSemiMedium,
      textTransform: 'capitalize',
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    typeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    userType: {
      ...theme.fonts.ttCommonsProMediumSmall,
      marginLeft: 4,
      textTransform: 'capitalize',
    },
    statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    main: {
      gap: 10,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    ratingText: {
      marginLeft: 4,
      fontSize: 12,
      color: '#666',
    },
    label: {
      fontSize: 12,
      fontWeight: '500',
    },
    buttonStyle: {
      borderColor: theme.colors.primary,
      borderRadius: 8,
    },
    flexBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
    },
    mainContainer: {
      flexDirection: 'column',
      gap: 10,
      flex: 1
    },
  });

export default UserListItem;
