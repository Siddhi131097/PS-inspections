import {View, Text, StatusBar, StyleSheet, TouchableOpacity, FlatList, ScrollView, SafeAreaView} from 'react-native';
import React, {useState, useMemo, useEffect, useRef} from 'react';
import {Button, Divider, Icon, TextInput, useTheme} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useMutation, useQuery} from '@apollo/client';

import CommonAppBarHeader from '../../../shared/commonComponents/commonAppBarHeader';
import UserProfile from '../../../shared/commonComponents/userprofile';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import LoadingScreen from '../../../shared/commonComponents/loadingScreen';
import {safeFirst} from '../../../shared/utils/helper/safeArrayAccess';

import CompanyIcon from '../../../assets/SVG/CompanyIcon';
import CustomerIcon from '../../../assets/SVG/CustomerIcon';
import PhoneIcon from '../../../assets/SVG/PhoneIcon';
import AddressIcon from '../../../assets/SVG/AddressIcon';
import AbnIcon from '../../../assets/SVG/AbnIcon';
import CustomStatusSwitch from './customSwitch';
import CalendarIcon from '../../../assets/SVG/CalendarIcon';
import WarningIcon from '../../../assets/SVG/WarningIcon';
import File from '../../../shared/commonComponents/fileUpload/file';
import {localDateString} from '../../../shared/utils/helper/function';
import moment from 'moment';
import {
  useUpdateCompanyCustomerMutation,
  useUpdateContractorMutation,
  useUpdateIndividualCustomerMutation,
  useUpdateInspectorMutation,
} from '../../../shared/api/simproServices';
import {useSendEmailMutation, useSendNotificationMutation} from '../../../shared/api/authServices';
import ConfirmationBottomSheet from '../../account/components/logoutButton/component/ConfirmationBottomSheet';
import { downloadDocument } from '../../../shared/commonServices/fileUploadService';
import { SUPPORT_EMAIL } from '../../../shared/config';
import { useToast } from 'react-native-toast-notifications';

const ProfileDetails = ({navigation, route}) => {
  const {currentFlow, userId} = route.params;
  const theme = useTheme();
  const toast = useToast();
  const styles = useThemedStyles(mainStyle);

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {
    data,
    loading: getUserLoader,
    refetch,
  } = useQuery(AllGraphqlConstant.GET_USER_PROFILE, {
    variables: {id: userId},
  });

  const firstUser = safeFirst(data?.getusers?.users);
  const {data: userProfilePhoto, loading: profilePictureLoader} = useQuery(AllGraphqlConstant.GET_MEDIA, {
    skip: !firstUser?.profile?.profilePictureId,
    variables: {id: firstUser?.profile?.profilePictureId},
  });

  const {
    data: licenseAll,
    loading: licenseLoading,
  } = useQuery(AllGraphqlConstant.GET_ALL_LICENSES);
  const licensess = licenseAll?.alllicensess?.licensess;

  const {
    data: inspectorMediasData,
    loading: jobMediaLoading,
  } = useQuery(AllGraphqlConstant.GET_INSPECTOR_MEDIA, {
    variables: {inspectorId: userId},
    skip: !userId,
  });

  const [updateUserInDBMutation, {loading: updateUserLoader}] = useMutation(AllGraphqlConstant.UPDATE_USER);
  const [createInspectorRating, {loading: ratingCreateLoader}] = useMutation(
    AllGraphqlConstant.CREATE_INSPECTOR_RATING,
  );
  const [updateInspectorRating, {loading: ratingUpdateLoader}] = useMutation(
    AllGraphqlConstant.UPDATE_INSPECTOR_RATING,
  );
  const [deleteInspectorRating, {loading: ratingDeleteLoader}] = useMutation(
    AllGraphqlConstant.DELETE_INSPECTOR_RATING,
  );
  const [updateInspectorInSimproMutation, {isLoading: updateInspectorLoading}] = useUpdateInspectorMutation();
  const [updateContractorInSimproMutation, {isLoading: updateContractorLoading}] = useUpdateContractorMutation();
  
  const [updateIndividualCustomer, {isLoading: individualCustomerLoading}] = useUpdateIndividualCustomerMutation();
  const [updateCompanyCustomer, {isLoading: customerUpdateLoading}] = useUpdateCompanyCustomerMutation();
  const [sendNotification, {isLoading: SendNotificationLoading}] = useSendNotificationMutation(); // TODO: Uncomment when notifications are needed
  const [sendEmail, {isLoading: loginLoading}] = useSendEmailMutation();

  const isLoading = [
    jobMediaLoading,
    licenseLoading,
    profilePictureLoader,
    getUserLoader,
    ratingCreateLoader,
    ratingUpdateLoader,
    ratingDeleteLoader,
    updateInspectorLoading,
    individualCustomerLoading,
    customerUpdateLoading,
    SendNotificationLoading,
    updateUserLoader,
    loginLoading,
    updateContractorLoading
  ].some(Boolean);

  const userData = data?.getusers?.users;
  const profileData = userData?.profile;
  const userActive = profileData?.status === 'active';
  const isIndividual = profileData?.customerType?.toLowerCase() === 'individual';
  const isCustomer = currentFlow === 'customer';

  const isContractor = profileData?.externalRole === "contractor";

  const profilePictureFromDb = userProfilePhoto?.getmedia?.media;
  const [toggle, setToggle] = useState(userActive);
  const [rating, setRating] = useState(0);

  const bottomSheetModalRef = useRef(null);

  const showToggle = !isCustomer && profileData?.status !== 'pending' && profileData?.status !== 'null';

  const statusLabel = toggle ? 'Active' : 'Suspend';
  const statusColor = toggle ? '#0B9444' : '#C62828';
  const iconColor = theme.dark ? theme.colors.whiteColor : theme.colors.blackColor;

  const userName = userData?.profile?.firstName || userData?.profile?.lastName ? `${userData?.profile?.firstName ?? ""} ${userData?.profile?.lastName ?? ""}` : userData?.profile?.name ?? "";
  const companyName = userName ? userName : userData?.companyData?.name ?? userData?.company?.name

  const userCurrentFlow = useMemo(() => {
    return currentFlow?.charAt(0).toUpperCase() + currentFlow?.slice(1);
  }, [currentFlow]);

  const items = useMemo(() => {
    const base = [
      {
        field: 'Phone Number',
        value: profileData?.mobileNumber,
        icon: <PhoneIcon color={iconColor}/>,
      },
    ];

    if (!isIndividual && isCustomer) {
      base.push(
        {
          field: 'Company Name',
          value: userData?.company?.name,
          icon: <CompanyIcon color={iconColor}/>,
        },
        {
          field: 'ABN',
          value: userData?.company?.abn,
          icon: <AbnIcon color={iconColor}/>,
        },
      );
    }

    base.push({
      field: 'Address',
      value: profileData?.address?.address,
      icon: <AddressIcon color={iconColor}/>,
    });

    return base;
  }, [profileData, userData, currentFlow, isIndividual]);

  const handleSuspentionMail = async currentLabel => {
    try {
      let response = await sendEmail({
        email: safeFirst(userData?.emails)?.address,
        params: {
          name: companyName,
          date: localDateString(new Date()),
          supportEmail: SUPPORT_EMAIL,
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

  const updateUserStatus = async newStatus => {
    bottomSheetModalRef.current?.dismiss();
    try {
      const queryVariable = {
        id: userData?._id,
        updates: {
          profile_UPDATE: {
            status: newStatus,
          },
        },
      };

      const simproPayload = {
        inspectorId: userData?.profile?.externalInspectorId,
        requestBody: {
          Archived: toggle,
        },
      };

      if (isCustomer && (statusLabel === 'Suspend' || statusLabel === 'Active')) {
        if (isIndividual) {
          await updateIndividualCustomer({
            customerID: userData?.profile?.externalCustomerId,
            body: simproPayload.requestBody,
          }).unwrap();
        } else {
          await updateCompanyCustomer({
            customerID: userData?.profile?.externalCustomerId,
            body: simproPayload.requestBody,
          }).unwrap();
        }
      }

      if (!isCustomer && (statusLabel === 'Suspend' || statusLabel === 'Active')) {
        if (isContractor) {
          await updateContractorInSimproMutation(simproPayload).unwrap();
        } else{
          await updateInspectorInSimproMutation(simproPayload).unwrap();
        }
      }
      await updateUserInDBMutation({variables: queryVariable});
      setToggle(newStatus === 'active');
      const currentLabel = statusLabel === 'Suspend' ? 'Suspension' : 'Activation';
      const payload = {
        notificationFor: 'handleUserActivationOrSuspension',
        data: { notificationName: "userActivationOrSuspension", userId: userData?._id },
      };
      handleSuspentionMail(currentLabel?.toString());
      // await sendNotification(payload).unwrap();
    } catch (error) {
      const message = isCustomer ? "Customer does not exist." : "Contractor does not exist."
      const firstError = safeFirst(error?.data?.errors);
      toast.show(firstError?.message ?? message, { type: 'danger' })
    }
  };

  const handleSwitchChange = e => {
    e?.stopPropagation?.();
    const newStatus = toggle ? 'suspended' : 'active';
    if (newStatus === 'suspended') {
      bottomSheetModalRef.current?.present();
    } else {
      updateUserStatus(newStatus);
    }
  };

  const renderItem = ({item}) => {
    const license = licensess.find(l => l._id === item.licenseId);
    return (
      <View style={styles.itemContainer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.docTitle}>{license.name}</Text>
          <View style={styles.docInfo}>
            {item.expiryDate ? (
              <>
                <CalendarIcon color={ theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} />
                <Text style={styles.docText}>
                  {' '}
                  Expiry : {localDateString(moment(item.expiryDate, 'MM/DD/YYYY HH:mm:ss').toDate())}
                </Text>
              </>
            ) : (
              <>
                  <WarningIcon color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} />
                <Text style={styles.docText}> {translations?.noExpiryDateRequired}</Text>
              </>
            )}
          </View>
        </View>

        <File
          file={safeFirst(item.mediaInfo)}
          textStyle={{color: theme.colors.blackColor}}
          containerStyle={{
            borderWidth: 0,
            borderColor: 'transparent',
            backgroundColor: 'transparent'
          }}
          isOpenIcon={true}
          isRemoveNeeded={false}
          showDocument={false}
          isDownloadNeeded={true} 
          iconSize={20}
          handleDownload={() => {
            downloadDocument(safeFirst(item.mediaInfo)?.fileUrl, license.name)
          }}
        />
      </View>
    );
  };
  const deleteRating = async () => {
    const queryVariable = {
      id: safeFirst(userData?.reviewRatingData)?._id,
    };
    try {
      const response = await deleteInspectorRating({variables: queryVariable});
      if (response) {
        refetch();
      }
    } catch (error) {}
  };

  const saveRating = async () => {
    try {
      if (rating === 0) {
        return
      }
      const queryVariable = {
        reviewAndRatings: {
          rating: rating,
          userId: userData?._id,
        },
      };
      const updateQueryVariable = {
        id: safeFirst(userData?.reviewRatingData)?._id,
        updates: {
          rating: rating,
        },
      };
      let response;
      if (safeFirst(userData?.reviewRatingData)?.rating) {
        response = await updateInspectorRating({variables: updateQueryVariable});
      } else {
        response = await createInspectorRating({variables: queryVariable});
      }
      if (response) {
        refetch();
      }
    } catch (error) {
      // console.log('error: ', error);
    }
  };
  useEffect(() => {
    setToggle(userActive);
    setRating(safeFirst(userData?.reviewRatingData)?.rating || 0);
  }, [userData]);

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor }]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.whiteColor} />
      <CommonAppBarHeader navigation={navigation} showShadow title={`${userCurrentFlow} Profile`} />

      {isLoading ? (
        <LoadingScreen />
      ) : (
          <ScrollView contentContainerStyle={[styles.scrollContainer, { backgroundColor: theme.dark ? theme.colors.surface : theme.colors.background, flexGrow: 1 }]} showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            <UserProfile profilePhoto={profilePictureFromDb} userData={userData} style={styles.profileCardBackground}>
              {isCustomer && (
                <View style={styles.typeRow}>
                  {isIndividual ? (
                    <CustomerIcon size="small" />
                  ) : (
                    <CompanyIcon size="small" color={theme.colors.primary} />
                  )}
                  <Text style={[styles.userType, {color: isIndividual ? '#2176FF' : '#0B9444'}]}>
                    {`${profileData?.customerType} User`}
                  </Text>
                </View>
              )}
            </UserProfile>

            <View style={styles.inputWrap}>
              {items.map(({field, value, icon, multiline}, idx) => (
                <TextInput
                  key={field + idx}
                  label={field}
                  left={<TextInput.Icon icon={() => icon} />}
                  textColor={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
                  style={styles.disabledTextInput}
                  value={value}
                  mode="outlined"
                  disabled
                  multiline={multiline}
                />
              ))}
            </View>

            {(showToggle || isCustomer) && (
              <View style={styles.statusContainer}>
                  <Text style={[theme.fonts.ttCommonsProMediumLarge, { color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor }]}>{`${userCurrentFlow} Status`}</Text>
                <CustomStatusSwitch value={toggle} onValueChange={handleSwitchChange}>
                  <Text style={[styles.label, {color: statusColor}]}>{statusLabel}</Text>
                </CustomStatusSwitch>
              </View>
            )}

            {!isCustomer && (
              <View style={styles.mainWrap}>
                <View style={styles.ratingWrap}>
                    <Text style={[theme.fonts.ttCommonsProMediumLarge, { color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor }]}>{translations?.addRating}</Text>
                  <View style={styles.ratingRow}>
                    <View style={styles.flexBox}>
                      {[...Array(5)].map((_, idx) => (
                        <TouchableOpacity key={idx} onPress={() => setRating(idx + 1)}>
                          <Icon source={rating >= idx + 1 ? 'star' : 'star-outline'} size={24} color="#f5c518" />
                        </TouchableOpacity>
                      ))}
                      <Text style={styles.ratingText}>({rating?.toFixed(1)})</Text>
                    </View>
                    {safeFirst(userData?.reviewRatingData)?._id && (
                      <Button mode="text" labelStyle={{color: theme.colors.secondary}} onPress={deleteRating}>
                        {translations?.clear}
                      </Button>
                    )}
                  </View>

                  <Button
                    mode="outlined"
                    labelStyle={{color: theme.colors.secondary}}
                    style={styles.saveBtnStyle}
                    disabled={rating === 0}
                    onPress={saveRating}>
                    {translations?.save}
                  </Button>
                </View>

                <Divider style={styles.dividerStyle} />

                <View style={styles.mainContainer}>
                  <Text style={styles.header}>{translations?.uploadedDocuments}</Text>
                  {inspectorMediasData?.allinspectorMedias?.inspectorMedias?.length > 0 ? (
                    <FlatList
                      data={inspectorMediasData?.allinspectorMedias?.inspectorMedias}
                      keyExtractor={(item, index) => index.toString()}
                      renderItem={renderItem}
                      ItemSeparatorComponent={() => <View style={styles.separator} />}
                      scrollEnabled={false} // Disable inner scrolling
                    />
                  ) : (
                    <View>
                      <Text style={styles.notUploaded}>{translations?.noDocumentsUploaded}</Text>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      )}
      {!isLoading && !isCustomer && !userActive && (
        <View style={styles.approveButtonWrapper}>
          <Button mode="outlined" style={styles.approveButton} onPress={() => updateUserStatus('active')}>
            <Text>{translations?.approveInspector}</Text>
          </Button>
        </View>
      )}

      <ConfirmationBottomSheet
        ref={bottomSheetModalRef}
        title={translations?.confirmSuspension}
        subTitle={`Are you sure you want to suspend ${companyName}?`}
        buttonText={translations?.suspend}
        onConfirm={() => updateUserStatus('suspended')}
      />
    </SafeAreaView>
  );
};

const mainStyle = theme =>
  StyleSheet.create({
    container: {
      padding: 20,
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.background,
      flex: 1,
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
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
      justifyContent: 'space-between',
      width: '100%',
    },
    ratingText: {
      marginLeft: 4,
      fontSize: 12,
      color: '#666',
    },
    label: {
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    mainContainer: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      padding: 20,
      borderRadius: 10,
      borderWidth: theme.dark ? 1 : 0,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor,
      marginBottom: 20
    },
    header: {
      ...theme.fonts.ttCommonsProMediumLarge,
      marginBottom: 20,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    itemContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderWidth: theme.dark ? 1 : 1,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.gray2,
      borderRadius: theme.dark ? 8 : 8
    },
    docTitle: {
      ...theme.fonts.ttCommonsProMediumSmall,
      marginBottom: 6,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    docInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    docText: {
      ...theme.fonts.ttCommonsProMediumSmall,
      color: theme.colors.gray,
    },
    notUploaded: {
      ...theme.fonts.ttCommonsProMediumSmall,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    actionIcons: {
      flexDirection: 'row',
    },
    separator: {
      height: 1,
      backgroundColor: '#eee',
      marginVertical: 12,
    },
    profileCardBackground: {
      backgroundColor: 'rgba(129, 173, 181, 0.1)',
    },
    disabledTextInput: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.surface,
    },
    statusContainer: {
      gap: 10,
      marginLeft: 5,
    },
    ratingStarsRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingSaveButton: {
      borderColor: theme.colors.secondary,
      borderRadius: 10,
    },
    approveButtonWrapper: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      paddingVertical: 10,
      paddingHorizontal: 20
    },
    approveButton: {
      borderRadius: 8,
      borderColor: theme.colors.primary,
    },
    dividerStyle: {
      marginVertical: 20,
      color: theme.colors.gray1,
      height: 1,
    },
    flex1: {
      flex: 1,
    },
    inputWrap: {
      marginVertical: 20,
      gap: 20,
    },
    mainWrap: {
      marginLeft: 5,
    },
    ratingWrap: {
      gap: 10,
      marginTop: 10,
      alignItems: 'flex-start',
    },
    flexBox: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    saveBtnStyle: {
      borderColor: theme.colors.secondary,
      borderRadius: 10,
    },
  });

export default ProfileDetails;
