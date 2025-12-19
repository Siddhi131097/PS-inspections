import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { useTheme, Text } from 'react-native-paper';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import { mainStyle } from './style';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import { calculateDistance, formattedAddress, handleGpsIconPress, localDateString } from '../../../../shared/utils/helper/function';
import CalendarIcon from '../../../../assets/SVG/CalendarIcon';
import { getCurrentLocation } from '../../../../shared/utils/helper/permissions';
import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';
import LoadingScreen from '../../../../shared/commonComponents/loadingScreen';
import JobStatusChip from '../../../home/components/JobStatusChip';
import GpsIcon from '../../../../assets/SVG/GpsIcon';
import { openGoogleMapsWithDirections, extractJobCoordinates } from '../../../../shared/utils/helper/mapNavigation';
import JobCardSkeleton from '../JobCalendarView/skeletonLoader/JobCardSkeleton';

const JobCardView = ({ data, schedule, jobStageData, selected, externalStyle, titleStyle, calendarView = false }) => {
  const { jobId, stage, name, dueDate } = data;

  const [distanceKm, setDistanceKm] = useState(null);
  const theme = useTheme();
  const styles = useThemedStyles(mainStyle);
  const userDetails = useSelector(state => state.users.userDetails);
  const { rawTranslations, appLanguage } = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const isCustomer = userDetails?.roles === 'customer' || userDetails?.roles === 'customerStaff';
  const isCurrentUserInspector = userDetails?.roles === 'inspector';

  const {data: jobData, loading: jobDataLoading} = useQuery(AllGraphqlConstant.GET_JOB_BY_ID, {
    variables: {id: jobId},
    skip: !jobId
  });

  const rawDate = schedule?.startDateTime || dueDate || null;
  const jobDatas = jobData?.getjobs?.jobs;
  const statusColor = (jobDatas?.status?.Color || data?.status?.Color) ?? null;
  
  const orderNumber = jobDatas ?? data;
  const siteAddress = jobDatas?.siteAddress;

  const parsedDate = useMemo(() => {
    if (!rawDate) return null;

    const formattedDate = moment(rawDate).format('MM/DD/YYYY HH:mm:ss');
    return moment(
      formattedDate !== 'Invalid date' ? formattedDate : rawDate,
      'MM/DD/YYYY HH:mm:ss'
    ).toDate();
  }, [rawDate]);

  // Compute start and end times separately (schedule may provide full ISO datetimes or just times)
  const startMoment = useMemo(() => {
    const s = schedule?.startTime || schedule?.startDateTime ||  null;
    if (!s) return null;
    const m = s ? moment(schedule.startTime, ['HH:mm', 'HH:mm:ss', 'hh:mm A']) : moment(schedule.startDateTime);
    return m && m.isValid() ? m : null;
  }, [schedule]);

  const endMoment = useMemo(() => {
    const e = schedule?.endTime ||schedule?.endDateTime || null;
    if (!e) return null;
    const m = e ? moment(e, ['HH:mm', 'HH:mm:ss', 'hh:mm A']) : moment(e);
    return m && m.isValid() ? m : null;
  }, [schedule]);

  const formattedStartTime = useMemo(() => (startMoment ? startMoment.format('hh:mm A') : (schedule?.startTime || null)), [startMoment, schedule]);
  const formattedEndTime = useMemo(() => (endMoment ? endMoment.format('hh:mm A') : (schedule?.endTime || null)), [endMoment, schedule]);

  const today = useMemo(() => new Date(), []);
  const isSameDay = useMemo(
    () => parsedDate && today.toDateString() === parsedDate.toDateString(),
    [today, parsedDate],
  );
  const isPast = useMemo(
    () => parsedDate && today > parsedDate && !isSameDay,
    [today, parsedDate, isSameDay]
  );
  const calendarColor = isSameDay
    ? 'orange'
    : isPast
      ? theme.colors.error
      : theme.colors.tertiary;

  // Distance calculation with comprehensive fallback logic
  const fetchCurrentLocation = useCallback(async () => {
    // First try to get coordinates from siteAddress
    let coordinates = siteAddress?.address?.location?.coordinates;

    // If not available, try to get from data.siteAddress.address
    if (!coordinates && data?.siteAddress?.address?.location?.coordinates) {
      coordinates = data.siteAddress.address.location.coordinates;
    }

    // If still not available, try to get from data.address
    if (!coordinates && data?.address?.location?.coordinates) {
      coordinates = data.address.location.coordinates;
    }

    if (!Array.isArray(coordinates) || coordinates.length !== 2) return;

    try {
      const location = await getCurrentLocation();
      if (location && location.latitude && location.longitude) {
        const [lon, lat] = coordinates;
        const distance = calculateDistance(location.latitude, location.longitude, lat, lon);
        setDistanceKm(distance);
      }
    } catch (error) {
      return null
    }
  }, [siteAddress, data]);

  useEffect(() => {
    fetchCurrentLocation();
  }, [siteAddress, data]);

  const jobStage = jobDatas?.stage || stage || jobStageData;

  const formattedTime = useMemo(() => {
    return parsedDate ? moment(parsedDate).format('hh:mm A') : null;
  }, [parsedDate]);

  const lastStatus = orderNumber?.contractorJobInfo?.at(-1)?.jobStatus;

  const isWordOrderActive = !['deleted', 'Archived'].includes(lastStatus ?? '');

  const lastPurchaseOrderStatus = orderNumber?.purchaseOrderInfo?.at(-1)?.orderStatus;

  const isPurchaseOrderActive = !['deleted', 'Archived'].includes(lastPurchaseOrderStatus ?? '');

  const jobName = jobDatas?.name || name || 'this job';
  return (
    <View style={[!jobDataLoading && styles.card, selected && styles.selected, externalStyle]}>
      {jobDataLoading ? (
        <JobCardSkeleton />
      ) : (
        <>
          {/* Title with optional status color dot */}
          <View style={[styles.row, {alignItems: 'center'}]}>
            <Text style={[titleStyle, {flexWrap: 'wrap', flexShrink: 1, marginBottom: 5}, styles.title]}>
              {jobDatas?.name || name || 'No Name Given'}
            </Text>
            {!!statusColor && (
              <View
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: 10,
                  backgroundColor: statusColor,
                  marginLeft: 8,
                  borderWidth: 1,
                  borderColor: 'gray',
                  marginTop: 0,
                }}
              />
            )}
          </View>

          {/* Address with location icon */}
          {formattedAddress(siteAddress, data) !== 'Address not available' && (
            <View style={[styles.row, {justifyContent: 'space-between', alignItems: 'center'}]}>
              <Text style={[styles.addressText, {flex: 1, flexWrap: 'wrap', flexShrink: 1}]}>
                {formattedAddress(siteAddress, data)}
              </Text>
              <TouchableOpacity style={{padding: 10}} onPress={() => handleGpsIconPress(siteAddress, data, jobName)}>
                <GpsIcon />
              </TouchableOpacity>
            </View>
          )}

          {/* Date/time: calendar-only layout or existing inline layout for other views */}
          {calendarView ? (
            <View style={[styles.row, {marginBottom: 10, alignItems: 'flex-start'}]}>
              <CalendarIcon color={calendarColor} />
              <View style={{flex: 1, marginLeft: 8}}>
                <Text style={[styles.dueText, {color: calendarColor, marginBottom: 4}]}>
                  {schedule?.startDateTime ? 'Scheduled on: ' : 'Due Date: '}
                  <Text style={{fontWeight: '600', color: calendarColor}}>
                    {parsedDate ? `${localDateString(parsedDate)}` : 'Not set'}
                  </Text>
                </Text>

                {(formattedStartTime || formattedEndTime) && (
                  <Text style={[styles.dueText, {color: calendarColor}]}>
                    {`${formattedStartTime || ''}${formattedEndTime ? ` - ${formattedEndTime}` : ''}`}
                  </Text>
                )}
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.row,
                {marginBottom: 10, alignItems: 'center'}, // allow multi-line wrap
              ]}>
              <CalendarIcon color={calendarColor} />
              <Text
                style={[
                  styles.dueText,
                  {
                    color: calendarColor,
                    flex: 1, // take remaining width
                    flexWrap: 'wrap', // wrap text
                    flexShrink: 1, // shrink if needed
                  },
                ]}>
                {schedule?.startDateTime ? 'Scheduled on: ' : 'Due Date: '}
                {parsedDate ? `${localDateString(parsedDate)}` : 'Not set'}
                {parsedDate && (formattedStartTime || formattedEndTime)
                  ? ` • ${formattedStartTime || ''}${formattedEndTime ? ` - ${formattedEndTime}` : ''}`
                  : ''}
              </Text>
            </View>
          )}
          {/* Purchase Order */}
          {isCustomer && (
            <>
              <View style={[styles.row, {marginBottom: 5}]}>
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>{translations?.totalCost} :</Text>
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>
                  {orderNumber?.total?.ExTax ? ` ${orderNumber?.total?.ExTax} $` : ' Pending'}
                </Text>
              </View>

              <View style={[styles.row]}>
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>
                  {translations?.PurchaseOrderNumber} :
                </Text>
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>
                  {orderNumber?.purchaseOrderInfo?.length > 0 && isPurchaseOrderActive
                    ? ` ${
                        orderNumber?.purchaseOrderInfo?.[orderNumber?.purchaseOrderInfo?.length - 1]
                          ?.externalVendorOrderId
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
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>{translations?.workOrderValue} :</Text>
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>
                  {orderNumber?.contractorJobInfo?.[orderNumber?.contractorJobInfo?.length - 1]?.total?.ExTax && isWordOrderActive
                    ? ` ${orderNumber?.contractorJobInfo?.[
                        orderNumber?.contractorJobInfo?.length - 1
                      ]?.total?.ExTax?.toFixed(2)} $`
                    : ' Pending'}
                </Text>
              </View>
              {/* Number */}
              <View style={[styles.row]}>
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>{translations?.WorkOrderNumber} :</Text>
                <Text style={[styles.assignInspectorText, styles.fadeOutText]}>
                  {orderNumber?.contractorJobInfo?.[orderNumber?.contractorJobInfo?.length - 1]?.externalContractorJobId && isWordOrderActive
                    ? ` ${
                        orderNumber?.contractorJobInfo?.[orderNumber?.contractorJobInfo?.length - 1]
                          ?.externalContractorJobId
                      }`
                    : ' N/A'}
                </Text>
              </View>
            </>
          )}

          {/* Bottom row: ensure distance can wrap if very long */}
          <View style={[styles.bottomRow, {alignItems: 'flex-start'}]}>
            <Text style={[styles.distance, {flex: 1, flexWrap: 'wrap', flexShrink: 1, paddingTop: 17}]}>
              {distanceKm != null ? `Distance: ${distanceKm.toFixed(1)} km` : ''}
            </Text>
            {!!jobStage && <JobStatusChip status={jobStage?.trim()} />}
          </View>
        </>
      )}
    </View>
  );
};

export default JobCardView;