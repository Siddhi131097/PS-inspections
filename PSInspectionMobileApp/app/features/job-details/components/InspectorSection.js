import React from 'react';
import {View, Text, FlatList, TouchableWithoutFeedback } from 'react-native';
import {Divider, useTheme} from 'react-native-paper';
import FastImage from 'react-native-fast-image';
import CheckListModal from '../../../shared/commonComponents/checklistModal.js/index.js';
import DirectionalMap from '../../../shared/commonComponents/directionalMap/index.js';
import AssignInspector from '../../home/subComponent/AssignInspector.js';
import ClockIcon from '../../../assets/SVG/ClockIcon.js';
import HourglassIcon from '../../../assets/SVG/HourglassIcon.js';
import CheckIcon from '../../../assets/SVG/CheckIcon.js';
import { useToast } from 'react-native-toast-notifications';
import ContactDetails from '../../../shared/commonComponents/ContactDetails';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles.js';
import createJobStyles from '../../home/subComponent/styles.js';
import createStyles from '../../home/styles.js';
import { useSelector } from 'react-redux';
import {safeFirst, safeGet} from '../../../shared/utils/helper/safeArrayAccess';

const STAGE_OPTIONS = [
  {label: 'Pending', value: 'Pending', icon: <ClockIcon color="#6750A4" />},
  {label: 'In Progress', value: 'Progress', icon: <HourglassIcon color="#DC6C00" />},
  {label: 'Completed', value: 'Complete', icon: <CheckIcon color="#009F4D" />},
];

const InspectorSection = ({
  jobDetails,
  userDetails,
  siteAddress,
  isInspectorAssigned,
  navigation,
  openModal,
  setOpenModal,
  handleImageClick,
  allExternalLookups,
  customerData,
  inspectorsData,
  userImageUrl,
  updateJobStatus,
  updateJobStage,
}) => {
  const styles = useThemedStyles(createJobStyles);
  const homeStyles = useThemedStyles(createStyles);
  const theme = useTheme();
  const toast = useToast();

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const siteData = siteAddress?.getsites?.sites;
  const siteCoords = siteAddress?.address?.location?.coordinates;
  const siteDataCoords = siteData?.address?.location?.coordinates;
  const initialAddress = {
    longitude: safeGet(siteCoords, 0) ?? safeGet(siteDataCoords, 0),
    latitude: safeGet(siteCoords, 1) ?? safeGet(siteDataCoords, 1),
  };

  const isCurrentUserInspector = userDetails?.roles === 'inspector';

  const renderPhotoItem = ({item}) => {
    return (
      <TouchableWithoutFeedback onPress={() => handleImageClick(safeFirst(jobDetails?.jobData)?.medias, item.fileUrl)}>
        <View>
          {item?.fileUrl ? (
            <FastImage source={{uri: item.fileUrl}} style={styles.photoStyle} />
          ) : (
            <Text>Invalid Image</Text>
          )}
        </View>
      </TouchableWithoutFeedback>
    );
  };

  const userCommon = userDetails?.roles === 'customer' || userDetails?.roles === 'admin';
  const customerPrimaryContact = jobDetails?.customerPrimaryContact;
  const customerDetails = {
    emails: [
      { address: customerPrimaryContact?.email }
    ],
    profile: {
      name: customerPrimaryContact?.givenName ?? customerPrimaryContact?.familyName,
      mobileNumber: customerPrimaryContact?.cellPhone ?? customerPrimaryContact?.altPhone,
      ...customerPrimaryContact
    }
  };  
  return (
    <View style={[styles.innerCard, styles.card]}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <Text style={homeStyles.inspectorTitle}>
          {isCurrentUserInspector || userDetails?.roles === 'admin'
            ? translations?.customerContactDetails
            : translations?.assignInspector}
        </Text>
      </View>
      <View>
        {safeFirst(jobDetails?.contractorAssignmentInfo)?.contractorId ||
        isCurrentUserInspector ||
        userDetails?.roles === 'admin' ? (
          <AssignInspector
            data={
              isCurrentUserInspector || userDetails?.roles === 'admin'
                ? {...customerDetails,customerProfile:jobDetails?.customerData,profileImageUrl: userImageUrl}
                : inspectorsData?.getusers?.users
            }
            navigation={navigation}
            userCommon={userCommon}
            isInspectorAssignPending={userDetails?.roles !== 'admin' && !isInspectorAssigned}
          />
        ) : (
          <Text style={homeStyles.assignInspectorText}>{translations?.notAssignedInspector}</Text>
        )}
      </View>

      {(isCurrentUserInspector || userDetails?.roles === 'admin') && (
        <View>
          {(siteAddress?.name || siteData?.name) && (siteAddress?.address?.address || siteData?.address?.address) && (
            <>
              {/* <View>
                <Divider style={{height: 1, color: theme.colors.gray1, marginVertical: 20}} />
                <View style={{flexDirection: 'row', gap: 10}}>
                  <Text style={styles.sectionTitle}>{translations?.mapDirection}</Text>
                </View>
                <View style={{gap: 20}}>
                  <View style={{flexDirection: 'row', gap: 12}}>
                    <CompanyIcon color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} size="medium" />
                    <Text
                      style={{
                        ...theme.fonts.ttCommonsProMediumLarge,
                        color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
                      }}>
                      {siteData?.name ?? siteAddress?.name}
                    </Text>
                  </View>
                </View>
              </View> */}

              <Divider style={{height: 1, color: theme.colors.gray1, marginVertical: 20, marginBottom: 0}} />

              {/* Primary Contact Details */}
              <ContactDetails
                translations={translations}
                primaryContact={jobDetails?.siteAddress?.primaryContact}
              />
            </>
          )}
          {isCurrentUserInspector && initialAddress?.longitude && initialAddress?.latitude && (
            <View style={styles.mapMainSection}>
              <DirectionalMap initialAddress={initialAddress} />
            </View>
          )}
        </View>
      )}

      {safeFirst(jobDetails?.jobData)?.medias?.some(item => item.fileType !== 'application/pdf') && (
        <>
          <Divider style={{height: 1, color: theme.colors.gray1, marginVertical: 20}} />
          <View>
            <Text style={styles.sectionTitle}>{translations?.uploadPhotos}</Text>
            <FlatList
              data={safeFirst(jobDetails?.jobData)?.medias?.filter(item => item.fileType !== 'application/pdf')}
              keyExtractor={item => item.id}
              renderItem={renderPhotoItem}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              numColumns={3}
              style={styles.gapMain}
            />
          </View>
        </>
      )}

      <CheckListModal
        visible={openModal.state}
        onClose={() => openModal.current === "stage" ? setOpenModal({ state: false, current: 'stage' }) : setOpenModal({ state: false, current: 'status' })}
        selectedStatus={openModal.current === "stage" ? jobDetails?.stage : jobDetails?.status?.ID ?? jobDetails?.status?.externalFieldId}
        onSelect={newStatus => openModal.current === "stage" ? updateJobStage(newStatus) : updateJobStatus(newStatus)}
        options={openModal.current === "stage" ? STAGE_OPTIONS : allExternalLookups}
      />
    </View>
  );
};

export default InspectorSection;