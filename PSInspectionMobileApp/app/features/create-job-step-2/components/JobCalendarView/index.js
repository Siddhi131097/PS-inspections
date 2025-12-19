import React, {useMemo, useCallback, useState, useEffect, useRef} from 'react';
import {SafeAreaView, StyleSheet, TouchableOpacity, Text, View, InteractionManager, RefreshControl} from 'react-native';
import {CalendarProvider, ExpandableCalendar, AgendaList} from 'react-native-calendars';
import {Icon, useTheme} from 'react-native-paper';
import {useSelector} from 'react-redux';
import moment from 'moment';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import JobCardView from '../JobCardView';
import {toDateKey} from '../../../../shared/utils/helper/function';
import MonthYearPickerModal from './MonthYearPickerModal';
import CalendarSkeleton from './skeletonLoader/CalendarSkeleton';
import JobCardSkeleton from './skeletonLoader/JobCardSkeleton';
import useManualOfflineMode from '../../../../shared/hooks/useManualOfflineMode';
import useIsOffline from '../../../../shared/hooks/useIsOffline';

// Convert time string (HH:MM) to minutes for sorting
function timeToMinutes(timeString) {
  if (!timeString) return 0;
  const [hours, minutes] = timeString.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

// Convert to AgendaList format
function getAgendaSections(jobSchedules = []) {
  const map = {};

  for (const jobSchedule of jobSchedules) {
    for (const block of jobSchedule?.schedules || []) {
      const dateKey = toDateKey(block.startDate);
      if (!map[dateKey]) map[dateKey] = [];

      map[dateKey].push({
        key: `${jobSchedule?._id}-${block?.startDate}`,
        job: jobSchedule,
        schedule: block,
      });
    }
  }

  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([title, data]) => ({
      title,
      data: data.sort((a, b) => {
        const timeA = timeToMinutes(a.schedule?.startTime);
        const timeB = timeToMinutes(b.schedule?.startTime);
        return timeA - timeB;
      }),
    }));
}

function JobsDayCalendar({
  navigation,
  jobSchedules,
  selectedDate,
  onDateChange,
  onMonthChange,
  datesWithJobs = [],
  onRefresh,
  refreshing = false,
  loader = false,
}) {
  const {isManualOffline} = useManualOfflineMode(); // Now from Redux - automatically triggers re-rende
  const theme = useTheme();
  const styles = useThemedStyles(baseStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const sections = useMemo(() => getAgendaSections(jobSchedules), [jobSchedules]);
  // Use datesWithJobs for calendar dots, fallback to sections if not provided
  const availableDates = useMemo(() => {
    if (datesWithJobs && datesWithJobs.length > 0) {
      return datesWithJobs;
    }
    return sections.map(s => s.title);
  }, [datesWithJobs, sections]);

  const [internalSelectedDate, setInternalSelectedDate] = useState(selectedDate);
  const [isMonthYearModalVisible, setIsMonthYearModalVisible] = useState(false);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [filteredReady, setFilteredReady] = useState(false);

  // Use internal state as primary, only sync with external when explicitly provided
  const currentSelectedDate = internalSelectedDate;

  // Get today's date key for comparison
  const getTodayDateKey = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Check if selected date is today
  const isTodaySelected = useMemo(() => {
    if (!currentSelectedDate) return false;
    const selectedDateKey = toDateKey(currentSelectedDate);
    const todayKey = getTodayDateKey();
    return selectedDateKey === todayKey;
  }, [currentSelectedDate]);

  // Check if network is offline
  const networkOffline = useIsOffline(false); // Don't pass manual offline to get actual network status
  const isOffline = isManualOffline || networkOffline;

  // Show offline message when offline (manual OR network) AND selected date is NOT today
  const shouldShowOfflineMessage = isOffline && !isTodaySelected;

  const handleDateChange = date => {
    if (date !== internalSelectedDate) {
      setInternalSelectedDate(selectedDate);
    }

    setInternalSelectedDate(date);
    onDateChange?.(date);
  };

  // Handle month change in calendar
  const handleMonthChange = useCallback(
    months => {
      if (onMonthChange && months && months.length > 0) {
        // Get the first visible month
        const month = months[0];
        // Extract year-month from the month object.
        const year = month.year;
        const monthNum = String(month.month).padStart(2, '0');
        const monthKey = `${year}-${monthNum}`;
        onMonthChange(monthKey);
      }
    },
    [onMonthChange],
  );
  const [interactionReady, setInteractionReady] = useState(false);

  // Only sync with external selectedDate on initial load or when explicitly changed
  useEffect(() => {
    if (selectedDate && selectedDate !== internalSelectedDate) {
      setInternalSelectedDate(selectedDate);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (jobSchedules?.length > 0) {
      if (filteredSections.length > 0) {
        setFilteredReady(true);
      } else {
        // Still calculating sections or no jobs for selected date
        setFilteredReady(false);
      }
    } else {
      setFilteredReady(false); // no jobs at all
    }
  }, [jobSchedules, filteredSections]);

  const hasInteractionRun = useRef(false);
  const isReadyRef = useRef(false);

  useEffect(() => {
    if (hasInteractionRun.current) return;
    hasInteractionRun.current = true;

    // Use a faster approach: requestAnimationFrame with a small delay
    // This is much faster than waiting for all interactions to complete
    let timeoutId;
    let rafId;

    // Try InteractionManager first, but with a maximum timeout
    const interaction = InteractionManager.runAfterInteractions(() => {
      if (!isReadyRef.current) {
        rafId = requestAnimationFrame(() => {
          if (!isReadyRef.current) {
            isReadyRef.current = true;
            setInteractionReady(true);
          }
        });
      }
    });

    // Fallback timeout to ensure we don't wait too long (max 150ms)
    // This ensures fast loading even if InteractionManager is slow
    timeoutId = setTimeout(() => {
      if (!isReadyRef.current) {
        isReadyRef.current = true;
        setInteractionReady(true);
      }
    }, 150);

    return () => {
      interaction?.cancel?.();
      if (timeoutId) clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const filteredSections = useMemo(() => {
    const match = sections.find(s => s.title === currentSelectedDate);
    return match ? [match] : [];
  }, [sections, currentSelectedDate]);

  const markedDates = useMemo(() => {
    const marks = {};
    availableDates.forEach(date => {
      marks[date] = {
        marked: true,
        dotColor: theme.colors.secondary,
      };
    });
    marks[currentSelectedDate] = {
      ...(marks[currentSelectedDate] || {}),
      selected: true,
      selectedColor: theme.colors.secondary,
      selectedTextColor: theme.colors.whiteColor,
    };
    return marks;
  }, [availableDates, currentSelectedDate, theme]);

  const renderItem = useCallback(
    ({item}) => (
      <TouchableOpacity
        style={styles.itemWrapper}
        activeOpacity={0.9}
        onPress={() => navigation.navigate('JobDetails', {jobId: item.job.jobId})}>
        <JobCardView
          data={{
            sireAddress: item?.job?.jobScheduleInfo,
            name: item?.job?.jobScheduleInfo?.name,
            contractorJobInfo: item?.job?.jobScheduleInfo?.contractorJobInfo,
            siteAddress: item?.job?.jobScheduleInfo?.siteAddress,
            ...item.job,
          }}
          schedule={item.schedule}
          jobStageData={item?.job?.jobStage}
          calendarView={true}
          titleStyle={{color: theme.colors.blackColor}}
          externalStyle={{margin: 5}}
        />
      </TouchableOpacity>
    ),
    [navigation, styles.itemWrapper, theme],
  );

  const renderEmpty = () => {
    return (
      <View style={styles.noJobsCard}>
        <Icon source="calendar-remove-outline" size={120} />
        <Text style={styles.noJobsText}>{translations?.noJobsScheduled || 'No jobs scheduled'}</Text>
      </View>
    );
  };

  const shouldShowInitialListSkeleton = useMemo(() => {
    if (!loader) {
      return false;
    }
    return !jobSchedules || jobSchedules.length === 0;
  }, [loader, jobSchedules]);

  const extractYearMonth = (date, fallback = currentSelectedDate) => {
    if (!date) date = fallback;

    if (typeof date === 'object') {
      if ('year' in date && 'month' in date) {
        return {year: date.year, month: date.month};
      }
      if (date.getFullYear) {
        return {year: date.getFullYear(), month: date.getMonth() + 1};
      }
    }

    const d = new Date(fallback);
    return {year: d.getFullYear(), month: d.getMonth() + 1};
  };

  // Open month/year selection modal
  const openMonthYearModal = useCallback(
    date => {
      const {year, month} = extractYearMonth(date);
      setCurrentYear(year);
      setCurrentMonth(month);
      setIsMonthYearModalVisible(true);
    },
    [currentSelectedDate],
  );

  // Handle month/year selection from modal
  const handleMonthYearSelect = useCallback(
    (year, month) => {
      const monthStr = String(month).padStart(2, '0');
      const newDate = `${year}-${monthStr}-01`;

      setCurrentYear(year);
      setCurrentMonth(month);
      setInternalSelectedDate(newDate);

      onMonthChange?.(`${year}-${monthStr}`);
      onDateChange?.(newDate);
    },
    [onMonthChange, onDateChange],
  );

  const renderCustomHeader = useCallback(
    date => {
      const {year, month} = extractYearMonth(date);
      const monthName = moment()
        .month(month - 1)
        .format('MMMM');

      return (
        <TouchableOpacity style={styles.headerContainer} onPress={() => openMonthYearModal(date)} activeOpacity={0.7}>
          <Text style={styles.headerText}>{`${monthName} ${year}`}</Text>
          <Icon source="chevron-down" size={20} color={theme.dark ? theme.colors.whiteColor : theme.colors.onSurface} />
        </TouchableOpacity>
      );
    },
    [openMonthYearModal, theme, styles],
  );

  // Early return must be AFTER all hooks are called
  if (!interactionReady) {
    return (
      <SafeAreaView style={styles.container}>
        <CalendarSkeleton />
        <View style={styles.skeletonListContainer}>
          <View style={styles.dateTitle} />
          {[1, 2, 3].map(item => (
            <JobCardSkeleton key={item} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CalendarProvider
        date={currentSelectedDate}
        onDateChanged={handleDateChange}
        onVisibleMonthsChange={handleMonthChange}
        showTodayButton={false}
        todayBottomMargin={16}>
        <ExpandableCalendar
          initialPosition="closed"
          markedDates={markedDates}
          renderHeader={renderCustomHeader}
          theme={{
            backgroundColor: theme.dark ? theme.colors.whiteColor : theme.colors.background,
            calendarBackground: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
            textSectionTitleColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
            selectedDayBackgroundColor: theme.dark ? theme.colors.whiteColor : theme.colors.secondary,
            selectedDayTextColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
            todayTextColor: theme.dark ? theme.colors.whiteColor : theme.colors.secondary,
            dayTextColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
            textDisabledColor: '#ccc',
            dotColor: theme.dark ? theme.colors.whiteColor : theme.colors.secondary,
            selectedDotColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
            arrowColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
            monthTextColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
          }}
        />
        {shouldShowOfflineMessage ? (
          <>
            <View style={styles.skeletonListContainer}>
              <Text
                style={{
                  fontSize: 16,
                  color: theme.colors.text,
                  textAlign: 'center',
                  marginBottom: 8,
                  ...theme.fonts.ttCommonsProSemiBoldMedium,
                }}>
                You're currently in Offline Mode
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: theme.colors.textSecondary || theme.colors.gray1,
                  textAlign: 'center',
                  ...theme.fonts.ttCommonsProLightSmall,
                }}>
                Latest job data will be available once you're back online.
              </Text>
            </View>
          </>
        ) : !filteredReady && jobSchedules?.length > 0 ? (
          <View style={styles.skeletonListContainer}>
            <View style={styles.dateTitle} />
            {[1, 2, 3].map(item => (
              <JobCardSkeleton key={item} />
            ))}
          </View>
        ) : (
          <AgendaList
            sections={filteredSections}
            renderItem={renderItem}
            sectionStyle={{
              backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
              paddingVertical: 5,
            }}
            ListEmptyComponent={() => {
              if (shouldShowInitialListSkeleton) {
                return (
                  <View style={styles.skeletonListContainer}>
                    <View style={styles.dateTitle} />
                    {[1, 2, 3].map(item => (
                      <JobCardSkeleton key={item} />
                    ))}
                  </View>
                );
              }

              if (jobSchedules?.length === 0) {
                return renderEmpty();
              }
              return (
                <View style={styles.skeletonListContainer}>
                  <View style={styles.dateTitle} />
                  {[1, 2, 3].map(item => (
                    <JobCardSkeleton key={item} />
                  ))}
                </View>
              );
            }}
            refreshControl={
              onRefresh && (
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[theme.colors.primary]}
                  tintColor={theme.colors.primary}
                  title={translations?.pullToRefresh || 'Pull to refresh'}
                  titleColor={theme.colors.onSurface}
                />
              )
            }
          />
        )}
      </CalendarProvider>

      {/* Month/Year Selection Modal */}
      <MonthYearPickerModal
        visible={isMonthYearModalVisible}
        onClose={() => setIsMonthYearModalVisible(false)}
        onSelect={handleMonthYearSelect}
        initialYear={currentYear}
        initialMonth={currentMonth}
      />
    </SafeAreaView>
  );
}

const areEqual = (prevProps, nextProps) => {
  return (
    prevProps.selectedDate === nextProps.selectedDate &&
    prevProps.jobSchedules === nextProps.jobSchedules &&
    prevProps.datesWithJobs === nextProps.datesWithJobs &&
    prevProps.loader === nextProps.loader &&
    prevProps.refreshing === nextProps.refreshing
  );
};

export default React.memo(JobsDayCalendar, areEqual);

const baseStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    itemWrapper: {
      marginRight: 20,
      marginLeft: 10,
      marginTop: 10,
    },
    noJobsCard: {
      margin: 15,
      padding: 20,
      borderRadius: 10,
      alignItems: 'center',
      backgroundColor: theme?.colors?.surface || '#f5f5f5',
    },
    noJobsText: {
      ...theme.fonts.ttCommonsProSemiMedium,
      marginTop: 10,
      fontSize: 16,
      color: theme?.colors?.onSurface || '#222',
    },
    skeletonListContainer: {
      flex: 1,
      padding: 10,
      marginTop: 10,
      gap: 5,
    },
    dateTitle: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 18,
      width: '40%',
      borderRadius: 4,
      marginLeft: 10,
    },
    headerContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 15,
      gap: 5,
    },
    headerText: {
      ...theme.fonts?.ttCommonsProSemiMedium,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
  });
