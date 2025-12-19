import React, {useEffect} from 'react';
import {Text, TouchableOpacity, TouchableWithoutFeedback, View} from 'react-native';
import {Button, useTheme} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useLazyQuery, useQuery} from '@apollo/client';
import moment from 'moment';

import createStyles from '../styles';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';

import { formattedAddress, handleGpsIconPress, localDateString, milesToKilometers } from '../../../shared/utils/helper/function';
import {safeFirst} from '../../../shared/utils/helper/safeArrayAccess';
import CalendarIcon from '../../../assets/SVG/CalendarIcon';
import EditIcon from '../../../assets/SVG/EditIcon';
import AssignInspector from '../subComponent/AssignInspector';
import LoadingScreen from '../../../shared/commonComponents/loadingScreen';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import MarkerIcon from '../../../assets/SVG/MarkerIcon';
import JobStatusChip from './JobStatusChip';
import GpsIcon from '../../../assets/SVG/GpsIcon';

const JobCard = ({item, navigation}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useTheme();

  // 🈶 Translations & User Info
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const userDetails = useSelector(state => state.users.userDetails);
  const isCurrentUserInspector = userDetails?.roles === 'inspector';
  const isCustomer = userDetails?.roles === 'customer' || userDetails?.roles === 'customerStaff';

  // 🗂 Job Data
  const mainData = item?.jobs ?? item;
  const jobCreatorCustomerId = mainData?.customerId;
  const assignmentInfo = safeFirst(mainData?.contractorAssignmentInfo) ?? {};
  const contractorId = assignmentInfo?.contractorId;
  const jobAssignmentId = assignmentInfo?.jobAssignmentId;
  const distanceInKilometers = milesToKilometers(item?.distanceInKm);

  // 🔁 Fetch Customer Info (on demand)
  const [fetchCustomerData, {data: customerQueryData, loading: userProfileLoading}] = useLazyQuery(
    AllGraphqlConstant.GET_USER_PROFILE,
    {variables: {id: jobCreatorCustomerId}},
  );

  // ✅ Fetch Assigned Inspector Profile
  const {data: inspectorsData, loading: inspectorProfileLoading} = useQuery(AllGraphqlConstant.GET_USER_PROFILE, {
    variables: {id: contractorId},
    skip: !contractorId,
  });

  // ✅ Fetch Job Assignment Info (status)
  const { data: jobAssignments, loading: jobAssignmentsLoading } = useQuery(AllGraphqlConstant.GET_ALL_JOB_ASSIGNMENTS, {
    variables: { id: jobAssignmentId, statusNin: "deleted" },
    skip: !contractorId,
  });

  // ✅ Fetch Profile Picture for Creator (customer)
  const firstCustomerUser = safeFirst(customerQueryData?.getusers?.users);
  const {data: userImageApiResponse, loading: profileImageLoading} = useQuery(AllGraphqlConstant.GET_MEDIA, {
    variables: {id: firstCustomerUser?.profile?.profilePictureId},
    skip: !firstCustomerUser?.profile?.profilePictureId,
  });

  useEffect(() => {
    if (jobCreatorCustomerId) fetchCustomerData();
  }, [jobCreatorCustomerId]);

  // 🔄 Final Customer/Inspector Data
  const customerData = customerQueryData?.getusers?.users;
  const inspectorData = inspectorsData?.getusers?.users;
  const userImageUrl = userImageApiResponse?.getmedia?.media?.fileUrl;

  // 📦 Job Status Conditions
  const assignmentStatus = jobAssignments?.getjobAssignments?.jobAssignments?.status;
  const isInspectorAssignPending = assignmentStatus === 'assigned';
  const userCommon = ['customer', 'admin'].includes(userDetails?.roles);
  const isLoading = [userProfileLoading, inspectorProfileLoading, jobAssignmentsLoading, profileImageLoading].some(
    Boolean,
  );

  // 📅 Date Logic
  const rawDate = mainData?.dueDate?.trim();
  const formattedDate = moment(rawDate).format('MM/DD/YYYY HH:mm:ss');
  const parsedDueDate = moment(
    formattedDate !== 'Invalid date' ? formattedDate : rawDate,
    'MM/DD/YYYY HH:mm:ss',
  ).toDate();
  const newDate = new Date();

  const isSameDay = newDate.toDateString() === parsedDueDate.toDateString();
  const isPast = newDate > parsedDueDate && !isSameDay;
  const calendarColor = isSameDay ? 'orange' : isPast ? theme.colors.error : theme.colors.tertiary;


  const lastStatus = mainData?.contractorJobInfo?.at(-1)?.jobStatus;

  const isWordOrderActive = !['deleted', 'Archived'].includes(lastStatus ?? '');

  const lastPurchaseOrderStatus = mainData?.purchaseOrderInfo?.at(-1)?.orderStatus;

  const isPurchaseOrderActive = !['deleted', 'Archived'].includes(lastPurchaseOrderStatus ?? '');
  // ===================
  // === UI RENDERING ==
  // ===================
  return (
    <View style={styles.card} key={item?._id}>
      {/* 📝 Job Title + Status + Due Date */}
      <TouchableWithoutFeedback onPress={() => navigation.navigate('JobDetails', {jobId: mainData?._id})}>
        <View>
          <View style={{flexDirection:'row'}}>
            <Text style={styles.jobTitle}>{mainData?.name === '' ? 'No Name' : mainData?.name}</Text>
            {!!mainData?.status?.Color && (
              <View
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: 10,
                  backgroundColor: mainData?.status?.Color,
                  marginLeft: 8,
                  borderWidth: 1,
                  borderColor: 'gray',
                  marginTop: 7,
                }}
              />
            )}
          </View>
          {formattedAddress(mainData?.siteAddress, mainData) !== 'Address not available' && (
            <View style={[styles.row, {justifyContent: 'space-between', alignItems: 'center'}]}>
              <Text style={[styles.addressText, {flex: 1, flexWrap: 'wrap', flexShrink: 1}]}>
                {formattedAddress(mainData?.siteAddress, mainData)}
              </Text>
              <TouchableOpacity onPress={() => handleGpsIconPress(mainData?.siteAddress, mainData, mainData.name)}>
                <GpsIcon />
              </TouchableOpacity>
            </View>
          )}
          <View style={[styles.row, {marginBottom: 10}]}>
            <CalendarIcon size={16} viewBox="0 0 20 20" color={calendarColor} />
            <Text style={{color: calendarColor}}>
              {translations?.completionDate} : {mainData?.dueDate ? localDateString(parsedDueDate) : 'Not Set'}
            </Text>
          </View>
          {/* Purchase order */}
          {isCustomer && (
            <>
              {/* Total Cost */}
              <View style={[styles.row, {marginBottom: 5}]}>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 16, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {translations?.totalCost} :
                </Text>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 16, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {mainData?.total?.ExTax ? `${mainData?.total?.ExTax?.toFixed(2)} $` : 'Pending'}
                </Text>
              </View>
              {/* PO Number */}
              <View style={[styles.row]}>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 16, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {translations?.PurchaseOrderNumber} :
                </Text>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 15, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {mainData?.purchaseOrderInfo?.length > 0 && isPurchaseOrderActive
                    ? ` ${
                        mainData?.purchaseOrderInfo?.[mainData?.purchaseOrderInfo?.length - 1]?.externalVendorOrderId
                      }`
                    : ' N/A'}
                </Text>
              </View>
            </>
          )}

          {/* Work Order */}
          {isCurrentUserInspector && (
            <>
              {/* Value */}
              <View style={[styles.row, {marginBottom: 5}]}>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 16, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {translations?.workOrderValue} :
                </Text>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 16, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {mainData?.contractorJobInfo?.[mainData?.contractorJobInfo?.length - 1]?.total?.ExTax && isWordOrderActive
                    ? `${mainData?.contractorJobInfo?.[mainData?.contractorJobInfo?.length - 1]?.total?.ExTax?.toFixed(
                        2,
                      )} $`
                    : ' Pending'}
                </Text>
              </View>
              {/* Number */}
              <View style={[styles.row]}>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 16, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {translations?.WorkOrderNumber} :
                </Text>
                <Text
                  style={[
                    styles.assignInspectorText,
                    {fontSize: 15, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor, opacity: 0.6},
                  ]}>
                  {mainData?.contractorJobInfo?.[mainData?.contractorJobInfo?.length - 1]?.externalContractorJobId && isWordOrderActive
                    ? `${
                        mainData?.contractorJobInfo?.[mainData?.contractorJobInfo?.length - 1]?.externalContractorJobId
                      }`
                    : ' N/A'}
                </Text>
              </View>
            </>
          )}

          {mainData.stage !== null && <JobStatusChip status={mainData.stage} />}
          {/* {item?.distanceInKm  && <Text style={styles.jobTitle}>{(item?.distanceInKm).toFixed(1)} km</Text>} */}
          {distanceInKilometers != null && (
            <View style={styles.markerWrap}>
              <MarkerIcon color={theme.colors.blackColor} size="small" />
              <Text style={{...theme.fonts.ttCommonsProMediumSmall, color: theme.colors.blackColor}} lineBreakMode={2}>
                {distanceInKilometers.toFixed(1)} km away
              </Text>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>

      <View style={styles.divider} />

      {/* 👷 Inspector Assignment Section */}
      <View style={styles.inspectorSection}>
        <View style={styles.inspectorWrapper}>
          <Text style={styles.inspectorTitle}>
            {isCurrentUserInspector
              ? 'Creator of Job'
              : mainData?.stage === 'Complete'
              ? 'Assigned Inspector'
              : translations?.assignInspector}
          </Text>

          {/* ✏️ Show Edit if already assigned and admin */}
          {contractorId &&
            !isInspectorAssignPending &&
            userDetails?.roles === 'admin' &&
            mainData?.stage !== 'Complete' &&
            mainData?.stage !== 'Invoiced' && (
              <TouchableWithoutFeedback
                onPress={() =>
                  navigation.navigate('selectInspector', {
                    jobId: mainData?._id,
                    ...(contractorId && {preSelected: inspectorData}),
                    simproJobId: mainData.jobId,
                    jobData: mainData,
                  })
                }>
                <EditIcon />
              </TouchableWithoutFeedback>
            )}
        </View>

        {isLoading ? (
          <LoadingScreen />
        ) : (
          <>
            {/* ⚠️ Inspector Assignment Pending Message */}
            {/* {isInspectorAssignPending && userCommon && (
              <Text style={{position: 'absolute', top: 80, left: 10, color: theme.colors.error}}>
                {translations?.jobAcceptingPending}
              </Text>
            )} */}

            {/* 🔒 Disable if pending & not accepted */}
            <View>
              {contractorId ? (
                <AssignInspector
                  data={isCurrentUserInspector ? {...customerData, profileImageUrl: userImageUrl} : inspectorData}
                  navigation={navigation}
                  userCommon={userCommon}
                  isInspectorAssignPending={isInspectorAssignPending}
                />
              ) : userDetails?.roles === 'admin' ? (
                <Button
                  mode="contained"
                  style={styles.assignInspectorButton}
                  labelStyle={[styles.assignInspectorText, {color: theme.colors.whiteColor}]}
                  onPress={() =>
                    navigation.navigate('selectInspector', {
                      jobId: mainData?._id,
                      simproJobId: item?.jobId,
                      jobData: mainData,
                    })
                  }
                  compact={true}>
                  + {translations?.assignInspector ?? 'Assign Inspector'}
                </Button>
              ) : (
                <View>
                  <Text style={styles.assignInspectorText}>
                    {translations?.notAssignedInspector ?? 'Not Assigned Yet!'}
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
      </View>
    </View>
  );
};

export default JobCard;
