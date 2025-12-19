import React, { useContext } from 'react';
import {View, Text, TouchableWithoutFeedback} from 'react-native';
import {Avatar, Chip, Divider, useTheme} from 'react-native-paper';
import moment from 'moment';
import EditIcon from '../../../assets/SVG/EditIcon';
import {width} from '../../../shared/constant';
import File from '../../../shared/commonComponents/fileUpload/file';
import {getStatusInfo} from '../../../shared/utils/helper/function';
import {downloadDocument} from '../../../shared/commonServices/fileUploadService';
import RenderHTML from 'react-native-render-html';
import {useState, useRef} from 'react';
import {TextInput, TouchableOpacity} from 'react-native';
import {useSelector} from 'react-redux';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import createCommonStyle from '../../../shared/commonStyles';
import { ThemeContext } from '../../../shared/utils/theme/themeContext';
import MarkerIcon from '../../../assets/SVG/MarkerIcon';
import { openGoogleMaps } from '../../../shared/commonComponents/directionalMap';
import GpsIcon from '../../../assets/SVG/GpsIcon';
import createStyles from '../../home/styles';
import createJobStyles from '../../home/subComponent/styles';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import { safeFirst, safeGet, safeLast } from '../../../shared/utils/helper/safeArrayAccess';

// Convert HEX color to RGB
const hexToRgb = (hex) => {
  let cleanedHex = hex.replace('#', '');
  if (cleanedHex.length === 3) {
    cleanedHex = cleanedHex
      .split('')
      .map(c => c + c)
      .join('');
  }
  const bigint = parseInt(cleanedHex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return { r, g, b };
};

// Check if color is dark
const isDarkColor = (hexColor) => {
  const { r, g, b } = hexToRgb(hexColor);

  // Calculate perceived brightness (YIQ formula)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 128; // <128 is dark, >128 is light
};

const JobDetailsSection = ({
  jobDetails,
  notCustomer,
  navigation,
  setOpenModal,
  updateScheduledDate,
  updateInspectorNotes: updateInspectorNotesProp,
  updateCustomerNotes: updateCustomerNotesProp,
}) => {
  const {currentTheme} = useContext(ThemeContext);
  const styles = useThemedStyles(createJobStyles);
  const homeStyles = useThemedStyles(createStyles);
  const commonStyles = createCommonStyle(currentTheme);
  const theme = useTheme();
  const {flexDirection,rowContainerWithCenterAlignment} = commonStyles;
  const updateInspectorNotes = updateInspectorNotesProp || (async () => {});
  const updateCustomerNotes = updateCustomerNotesProp || (async () => {});

  const userDetails = useSelector(state => state.users.userDetails);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const isCustomer = userDetails?.roles === 'customer' || userDetails?.roles === 'customerStaff';
  const isInspector = userDetails?.roles === 'inspector';
  const isAdmin = userDetails?.roles === 'admin';
  const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';

  const [isSchedulePickerVisible, setIsSchedulePickerVisible] = useState(false);
  const [isUpdatingSchedule, setIsUpdatingSchedule] = useState(false);

  const parseDateSafe = rawDate => {
    const parsed = moment(rawDate, 'MM/DD/YYYY HH:mm:ss', true);
    return parsed.isValid() ? parsed : null;
  };

  const localDateString = date => (date ? moment(date).format('DD MMM YYYY') : 'Not Set');

  // Local editable state for notes (single state manager)
  const [notesEdit, setNotesEdit] = useState({
    editing: null, // 'inspector' | 'customer' | null
    drafts: {
      inspector: jobDetails?.inspectorNotes ?? '',
      customer: jobDetails?.customerNotes ?? '',
    },
  });

  // Fetch installation types to resolve parent/child naming for Work Type
  const { data: installationTypeData } = useQuery(AllGraphqlConstant.GET_DESCRIPTION_TYPES);
  const allInstallationType = installationTypeData?.allinstallationTypess?.installationTypess || [];

  const resolvedWorkTypeName = useMemo(() => {
    // If we have an object with parentId, prefer showing parent's name
    const installationType = jobDetails?.installationType;

    // Helper to find type name by id
    const getTypeById = id => allInstallationType.find(t => t?._id === id);

    // Case 1: installationType is an object with parentId
    if (installationType && typeof installationType === 'object') {
      const parentId = installationType?.parentId;
      if (parentId && parentId !== 0) {
        const parent = getTypeById(parentId);
        if (parent?.name) return parent.name;
      }
      // Fall back to its own name
      if (installationType?.name) return installationType.name;
    }

    // Case 2: jobDetails carries an installationTypeId (id of child or parent)
    const installationTypeId = jobDetails?.installationTypeId || jobDetails?.installationType;
    if (installationTypeId) {
      const childOrParent = getTypeById(installationTypeId);
      if (childOrParent) {
        if (childOrParent?.parentId && childOrParent.parentId !== 0) {
          const parent = getTypeById(childOrParent.parentId);
          if (parent?.name) return parent.name;
        }
        if (childOrParent?.name) return childOrParent.name;
      }
    }

    return undefined;
  }, [jobDetails?.installationType, jobDetails?.installationTypeId, allInstallationType]);

  const renderDocumentItem = ({item}) => {
    if (!item) return null;
    return (
      <View style={{flex: 1, marginVertical: 10}}>
        <File
          file={item}
          isRemoveNeeded={false}
          textStyle={{color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}}
          isOpenIcon={true}
          isDownloadNeeded={true}
          handleDownload={() => {
            downloadDocument(item?.fileUrl, 'WorkOrderReport.pdf');
          }}
        />
      </View>
    );
  };

  const getStatus = status => {
    const statusInfo = getStatusInfo(status);
    if (!statusInfo) return null;
    const {icon: Icon, style, text, statusText} = statusInfo;
    return (
      <View style={[homeStyles.chip, homeStyles[text], styles.marginBottom0]}>
        <Icon />
        <Text style={homeStyles[style]}>{statusText}</Text>
      </View>
    );
  };

  const initialAddress = {
    longitude: safeGet(jobDetails?.siteAddress?.address?.location?.coordinates, 0),
    latitude: safeGet(jobDetails?.siteAddress?.address?.location?.coordinates, 1),
  };

  // Build full formatted address with fallbacks
  const formattedAddress = useMemo(() => {
    const addressData = jobDetails?.siteAddress?.address || jobDetails?.address || null;
    if (!addressData) return 'Address not available';

    const parts = [];

    let streetAddress = '';
    if (addressData.address) {
      streetAddress = String(addressData.address).replace(/\r\n/g, ', ').trim();
    } else if (addressData.streetAddress) {
      streetAddress = String(addressData.streetAddress).trim();
    } else if (addressData.street) {
      streetAddress = String(addressData.street).trim();
    }
    if (streetAddress) parts.push(streetAddress);

    if (addressData.city && !streetAddress?.toLowerCase()?.includes(String(addressData?.city)?.toLowerCase())) {
      parts.push(addressData.city);
    }

    if (addressData.state) parts.push(addressData.state);

    if (addressData.postalCode) parts.push(addressData.postalCode);
    else if (addressData.zipCode) parts.push(addressData.zipCode);
    else if (addressData.zip) parts.push(addressData.zip);

    if (addressData.country) parts.push(addressData.country);
    
    return parts.length > 0 ? parts.join(', ') : 'Address not available';
  }, [jobDetails?.siteAddress?.address, jobDetails?.address]);

  const hasCoordinates = typeof initialAddress?.latitude === 'number' && typeof initialAddress?.longitude === 'number';

  const backgroundColor = jobDetails?.status?.Color ?? '#ccc';
  const textColor = isDarkColor(backgroundColor) ? '#fff' : '#000';
  const completedNdNotCustomer = notCustomer || jobDetails?.stage === "Complete";
  
  return (
    <>
      <View style={[styles.innerCard, styles.card]}>
        <Text style={styles.sectionTitle}>{jobDetails?.name === '' ? 'No Name' : jobDetails?.name}</Text>
        <View style={styles.addressWrap}>
          <Text
            style={[styles.chipText]}>
            Address :
          </Text>
          <Text
            style={[styles.addressField, { maxWidth: '70%', justifyContent: 'flex-start' }]} numberOfLines={3}>
            {formattedAddress}
          </Text>
          {formattedAddress !== 'Address not available' && hasCoordinates && (
            <TouchableOpacity onPress={() => openGoogleMaps(initialAddress.latitude, initialAddress.longitude)} style={{ height: '100%', marginLeft: 'auto', justifyContent: 'flex-start' }}>
              <GpsIcon />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.jobInfo}>
          {/* Job Stage */}
          <View style={styles.chipWrap}>
            <View style={{flexDirection: 'row', gap: 5, alignItems: 'center'}}>
              <Text style={styles.chipText}>{translations?.jobStage}</Text>
              {/* {isAdmin && (
                <TouchableWithoutFeedback
                  onPress={() => setOpenModal({state: true, current: 'stage'})}
                  disabled={notCustomer || jobDetails?.stage === 'Complete'}>
                  <EditIcon
                    style={[styles.marginRight, (notCustomer || jobDetails?.stage === 'Complete') && {opacity: 0.5}]}
                    big={false}
                    color={theme.colors.primary}
                  />
                </TouchableWithoutFeedback>
              )} */}
            </View>
            {jobDetails?.stage && getStatus(jobDetails?.stage)}
          </View>

          {/* Job ID */}
          <View style={styles.chipWrap}>
            <Text style={styles.chipText}>{translations?.jobId}</Text>
            <Chip style={styles.chipJobId}>{jobDetails?.customJobId}</Chip>
          </View>

          {/* Job Status */}
          <View style={styles.chipWrap}>
            <View style={{flexDirection: 'row', gap: 10}}>
              <Text style={styles.chipText}>{translations?.jobStatus}</Text>
              {isInspector && (
                <TouchableWithoutFeedback
                  onPress={() => setOpenModal({state: true, current: 'status'})}
                  disabled={notCustomer}>
                  <EditIcon
                    style={[styles.marginRight, notCustomer && {opacity: 0.5}]}
                    big={false}
                    color={theme.colors.primary}
                  />
                </TouchableWithoutFeedback>
              )}
            </View>
            <Chip style={[styles.chipService, { backgroundColor: backgroundColor,marginBottom:3 }]} textStyle={{ color: textColor }}>{jobDetails?.status?.Name ?? 'Not Given'}</Chip>
          </View>
        </View>

        <Divider style={[{ height: 1, color: theme.colors.gray1, marginBottom: 15}]} />
        
        <View style={styles.datesContainer}>
          <View style={[rowContainerWithCenterAlignment, { gap: 20 }]}>
            <View style={flexDirection}>
              <View style={styles.dateItem}>
                <Avatar.Icon
                  size={width * 0.065}
                  icon="calendar"
                  style={styles.backgroundTransparent}
                  color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
                />
                <Text style={styles.dateText}>{translations?.scheduledDate}</Text>
                {isInspector && safeFirst(safeLast(jobDetails?.jobScheduleInfo)?.schedules)?.startDateTime && (
                  <View style={{ paddingLeft: 5 }}>
                    <TouchableWithoutFeedback
                      disabled={(completedNdNotCustomer || isUpdatingSchedule)}
                      onPress={() => {
                        if (!isUpdatingSchedule) {
                          setIsSchedulePickerVisible(true);
                        }
                      }}>
                      <EditIcon
                        style={[styles.marginRight, (completedNdNotCustomer || isUpdatingSchedule ) && { opacity: 0.5 }]}
                        big={false}
                        color={theme.colors.primary}
                      />
                    </TouchableWithoutFeedback>
                  </View>
                )}
              </View>
              <Text style={styles.dateSubTitle}>
                {localDateString(safeFirst(safeLast(jobDetails?.jobScheduleInfo)?.schedules)?.startDateTime)}
              </Text>
            </View>
            <View style={flexDirection}>
              <View style={styles.dateItem}>
                <Avatar.Icon
                  size={width * 0.065}
                  icon="calendar"
                  style={styles.backgroundTransparent}
                  color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
                />
                <Text style={styles.dateText}>{translations?.completionDate}</Text>
              </View>
              <Text style={styles.dateSubTitle}>{localDateString(parseDateSafe(jobDetails?.dueDate))}</Text>
            </View>
          </View>
          {/* <View style={flexDirection}>
            <View style={styles.dateItem}>
              <Avatar.Icon
                size={width * 0.065}
                icon="calendar"
                style={styles.backgroundTransparent}
                color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
              />
              <Text style={styles.dateText}>{translations?.createdDate}</Text>
            </View>
            <Text style={styles.dateSubTitle}>{localDateString(parseDateSafe(jobDetails?.dateIssued))}</Text>
          </View> */}

          {jobDetails?.preferredStartTime && (
            <View style={flexDirection}>
              <View style={styles.dateItem}>
                <Avatar.Icon
                  size={width * 0.065}
                  icon="calendar"
                  style={styles.backgroundTransparent}
                  color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
                />
                <Text style={styles.dateText}>{translations?.inspectionStartTime}</Text>
              </View>
              <Text style={styles.dateSubTitle}>
                {moment.utc(jobDetails?.preferredStartTime).local().format('hh:mm A')}
              </Text>
            </View>
          )}

          {jobDetails?.preferredEndTime && (
            <View style={flexDirection}>
              <View style={styles.dateItem}>
                <Avatar.Icon
                  size={width * 0.065}
                  icon="calendar"
                  style={styles.backgroundTransparent}
                  color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
                />
                <Text style={styles.dateText}>{translations?.inspectionEndTime}</Text>
              </View>
              <Text style={styles.dateSubTitle}>
                {moment.utc(jobDetails?.preferredEndTime).local().format('hh:mm A')}
              </Text>
            </View>
          )}
        </View>
        {jobDetails?.installationType && (
          <View style={{marginBottom: 15}}>
            <Text style={styles.sectionSubtitle}>{translations?.workType}</Text>
            <Text style={styles.description}>{resolvedWorkTypeName || jobDetails?.installationType?.name || 'Not Given'}</Text>
          </View>
        )}

        {jobDetails?.installationType && jobDetails?.installationType?.parentId !== "0" && (
          <View style={{ marginBottom: 15 }}>
            <Text style={styles.sectionSubtitle}>{translations?.additionalType}</Text>
            <Text style={styles.description}>{jobDetails?.installationType?.name || 'Not Given'}</Text>
          </View>
        )}

        {jobDetails?.description && (
          <View>
            <Text style={styles.sectionSubtitle}>{translations?.description}</Text>
            <RenderHTML contentWidth={width} source={{html: jobDetails.description}} baseStyle={styles.description} />
          </View>
        )}

        {(isInspector || isCustomer) && (
          <View style={{marginTop: 15}}>
            <Text style={[styles.sectionSubtitle, {fontSize: 16, marginBottom: 5, marginLeft: 5}]}>{'Info'}</Text>
            <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 5}}>
              {jobDetails?.tags?.length > 0 ? (
                jobDetails?.tags?.map(data => {
                  return (
                    <View style={{backgroundColor: '#DBEAFE', borderRadius: 10, paddingHorizontal: 5, marginLeft: 3}}>
                      <Text
                        style={[styles.description, {margin: 5, marginHorizontal: 5, color: '#1D4ED8', fontSize: 13}]}>
                        {data.Name}
                      </Text>
                    </View>
                  );
                })
              ) : (
                <Text style={[styles.sectionSubtitle, {fontSize: 14}]}>{'No Info Found!'}</Text>
              )}
            </View>
          </View>
        )}

        <Divider style={[{ height: 1, color: theme.colors.gray1, marginBottom: 15, marginTop: 15 }]} />

        <View style={[styles.gapSection]}>
          <View>
            <Text style={styles.sectionSubtitle}>{translations?.note}</Text>
            <RenderHTML
              contentWidth={width}
              source={{html: jobDetails?.notes || translations?.noNote}}
              baseStyle={styles.description}
            />
          </View>

          {/* Inspector Notes */}
          <View style={{marginBottom: 5, marginTop: 15}}>
            <View style={{flexDirection: 'row', gap: 10}}>
              <Text style={styles.sectionSubtitle}>{translations?.inspectorNotes ?? 'Inspector Notes'}</Text>
              {isInspector && (
                <TouchableOpacity
                  onPress={() => {
                    setNotesEdit(prev => ({
                      ...prev,
                      editing: 'inspector',
                      drafts: {...prev.drafts, inspector: jobDetails?.inspectorNotes ?? ''},
                    }));
                  }}>
                  <EditIcon color={theme.colors.primary} big={false} />
                </TouchableOpacity>
              )}
            </View>
            {notesEdit.editing !== 'inspector' ? (
              <Text style={styles.description}>
                {jobDetails?.inspectorNotes?.trim()?.length
                  ? jobDetails?.inspectorNotes
                  : translations?.noNote ?? 'No Note'}
              </Text>
            ) : (
              <View>
                <TextInput
                  multiline
                  numberOfLines={5}
                  value={notesEdit.drafts.inspector}
                  onChangeText={text => setNotesEdit(prev => ({...prev, drafts: {...prev.drafts, inspector: text}}))}
                  placeholder={translations?.enterNotes ?? 'Enter notes'}
                  placeholderTextColor={theme.colors.gray1}
                  style={[
                    styles.textInput,
                    {
                      minHeight: 100,
                      textAlignVertical: 'top',
                      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
                      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
                      borderWidth: 1,
                      borderColor: theme.colors.gray1,
                      borderRadius: 8,
                      padding: 10,
                    },
                  ]}
                />
                <View style={{flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8}}>
                  <TouchableOpacity
                    onPress={() => {
                      setNotesEdit(prev => ({...prev, editing: null}));
                    }}>
                    <Text style={[styles.sectionSubtitle, {color: theme.colors.gray}]}>
                      {translations?.cancel ?? 'Cancel'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      await updateInspectorNotes(notesEdit.drafts.inspector);
                      setNotesEdit(prev => ({...prev, editing: null}));
                    }}>
                    <Text style={[styles.sectionSubtitle, {color: theme.colors.primary}]}>
                      {translations?.save ?? 'Save'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Customer Notes */}
          <View style={{marginTop: 10}}>
            <View style={{flexDirection: 'row', gap: 10}}>
              <Text style={styles.sectionSubtitle}>{translations?.customerNotes ?? 'Customer Notes'}</Text>
              {isCustomer && (
                <TouchableOpacity
                  onPress={() => {
                    setNotesEdit(prev => ({
                      ...prev,
                      editing: 'customer',
                      drafts: {...prev.drafts, customer: jobDetails?.customerNotes ?? ''},
                    }));
                  }}>
                  <EditIcon color={theme.colors.primary} big={false} />
                </TouchableOpacity>
              )}
            </View>
            {notesEdit.editing !== 'customer' ? (
              <Text style={styles.description}>
                {jobDetails?.customerNotes?.trim()?.length
                  ? jobDetails?.customerNotes
                  : translations?.noNote ?? 'No Note'}
              </Text>
            ) : (
              <View>
                <TextInput
                  multiline
                  numberOfLines={5}
                  value={notesEdit.drafts.customer}
                  onChangeText={text => setNotesEdit(prev => ({...prev, drafts: {...prev.drafts, customer: text}}))}
                  placeholder={translations?.enterNotes ?? 'Enter notes'}
                  placeholderTextColor={theme.colors.gray1}
                  style={[
                    styles.textInput,
                    {
                      minHeight: 100,
                      textAlignVertical: 'top',
                      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
                      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
                      borderWidth: 1,
                      borderColor: theme.colors.gray1,
                      borderRadius: 8,
                      padding: 10,
                    },
                  ]}
                />
                <View style={{flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8}}>
                  <TouchableOpacity
                    onPress={() => {
                      setNotesEdit(prev => ({...prev, editing: null}));
                    }}>
                    <Text style={[styles.sectionSubtitle, {color: theme.colors.gray}]}>
                      {translations?.cancel ?? 'Cancel'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      await updateCustomerNotes(notesEdit.drafts.customer);
                      setNotesEdit(prev => ({...prev, editing: null}));
                    }}>
                    <Text style={[styles.sectionSubtitle, {color: theme.colors.primary}]}>
                      {translations?.save ?? 'Save'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Purchase Order Document */}
          {isCustomer && (
            <View style={{marginTop: 15}}>
              <Text style={[styles.sectionSubtitle]}>{'Purchase Order Document'}</Text>
              <View style={{flex: 1, marginVertical: 5}}>
                {jobDetails?.purchaseOrderInfo?.length > 0 &&
                safeFirst(safeLast(jobDetails?.purchaseOrderInfo)?.purchaseOrderMedias)?.purchaseMediaInfo?.[0] ? (
                  <File
                    file={
                      safeFirst(safeLast(jobDetails?.purchaseOrderInfo)?.purchaseOrderMedias)?.purchaseMediaInfo?.[0]
                    }
                    isRemoveNeeded={false}
                    textStyle={{color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}}
                    isOpenIcon={true}
                    isDownloadNeeded={true}
                    handleDownload={() => {
                      downloadDocument(
                        safeFirst(safeLast(jobDetails?.purchaseOrderInfo)?.purchaseOrderMedias)?.purchaseMediaInfo?.[0]?.fileUrl,
                        'PurchaseOrderDocument.pdf',
                      );
                    }}
                  />
                ) : (
                  <View style={{paddingHorizontal: 7, paddingVertical: 0, borderRadius: 10}}>
                    <Text>Document Not Found!!</Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </View>
      <DateTimePickerModal
        isVisible={isSchedulePickerVisible}
        mode={'date'}
        date={
          safeFirst(safeLast(jobDetails?.jobScheduleInfo)?.schedules)?.startDateTime
            ? new Date(safeFirst(safeLast(jobDetails?.jobScheduleInfo)?.schedules)?.startDateTime)
            : new Date()
        }
        onCancel={() => {
          setIsSchedulePickerVisible(false);
          setIsUpdatingSchedule(false)
        }}
        onConfirm={async (date) => {
          setIsSchedulePickerVisible(false); // Close immediately before async operation
          setIsUpdatingSchedule(true) // Prevent reopening during update
          try {
            const response = await updateScheduledDate(date);
            if (response) {
              setIsUpdatingSchedule(false)
            }
          } catch (e) {
            // Error handled by updateScheduledDate
              setIsUpdatingSchedule(false)
          } finally {
            // Reset after a short delay to allow state updates to complete
            setTimeout(() => {
              setIsUpdatingSchedule(false)
            }, 100);
          }
        }}
      />
    </>
  );
};

export default JobDetailsSection;
