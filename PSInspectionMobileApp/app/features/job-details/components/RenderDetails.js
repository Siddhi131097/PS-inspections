import React from 'react';
import {View, Text, FlatList} from 'react-native';
import {List, Avatar, useTheme} from 'react-native-paper';
import moment from 'moment';
import {localDateString} from '../../../shared/utils/helper/function.js';
import AssignInspector from '../../home/subComponent/AssignInspector.js';
import {useSelector} from 'react-redux';
import JobDetailsSection from './JobDetailsSection.js';
import InspectorSection from './InspectorSection.js';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles.js';
import createJobStyles from '../../home/subComponent/styles.js';
import createStyles from '../../home/styles.js';
import ActionButtons from './ActionButton.js';
import {safeFirst} from '../../../shared/utils/helper/safeArrayAccess';

const RenderDetails = props => {
  const {
    jobDetails,
    navigation,
    siteAddress,
    handleImageClick,
    isInspectorAssignPending,
    isInspectorAssigned,
    isBusinessCustomer,
    notCustomer,
    isAdmin,
    allInstallationType,
    allExternalLookups,
    checklistData,
    customerData,
    inspectorsData,
    userImageUrl,
    jobAssignmentsData,
    openModal,
    setOpenModal,
    updateJobStatus,
    updateJobStage,
    updateInspectorNotes,
    updateCustomerNotes,
    updateScheduledDate,
    handleAcceptJob,
    confirmDecline,
    isJobCompletionInfoAvailable,
    isJobCompleted,
    isCustomer,
    isInspector
  } = props;

  const theme = useTheme();
  const styles = useThemedStyles(createJobStyles);
  const homeStyles = useThemedStyles(createStyles);
  const userDetails = useSelector(state => state.users.userDetails);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const jobAssignments = jobAssignmentsData?.
    alljobAssignmentss
    ?.jobAssignmentss
  const newDate = new Date();

  const parseDateSafe = rawDate => {
    const parsed = moment(rawDate, 'MM/DD/YYYY HH:mm:ss', true);
    return parsed.isValid() ? parsed : null;
  };

  const oldDate = parseDateSafe(jobDetails?.dueDate)?.toISOString();

  const timelineSteps = [
    {
      id: '1',
      title: translations?.jobCreated,
      date: parseDateSafe(jobDetails?.dateIssued),
      completed: true,
      iconColor: theme.colors.completed,
    },
    ...(isInspectorAssigned
      ? [
        {
          id: '2',
          title: 'Inspector Assigned',
          date: parseDateSafe(jobAssignments?.updatedAt),
          completed: true,
          iconColor: theme.colors.gray1,
        },
      ]
      : []),
    ...(jobDetails?.stage === "Complete" && checklistData?.getjobCompletion?.jobCompletion?.inspectionCompletedDate
      ? [
        {
          id: '3',
          title: 'Completion Date',
          date: parseDateSafe(checklistData?.getjobCompletion?.jobCompletion?.inspectionCompletedDate),
          completed: jobDetails?.stage === 'completed' || jobDetails?.stage === 'Complete',
          iconColor: theme.colors.completed,
        },
      ]
      : []),
    {
      id: '4',
      title: translations?.inspectionCompletionDate,
      date: parseDateSafe(jobDetails?.dueDate),
      completed: jobDetails?.stage === 'completed' || jobDetails?.stage === 'Complete',
      notDone: newDate > oldDate,
      iconColor: theme.colors.gray1,
    },
  ];

  const renderTimelineItem = ({item, index}) => (
    <View key={item.id} style={styles.timelineItem}>
      {index !== timelineSteps.length - 1 && (
        <View
          style={[
            styles.timelineLine,
            {
              backgroundColor: item.completed
                ? theme.colors.completed
                : item.notDone
                  ? theme.colors.error
                  : theme.colors.gray,
            },
          ]}
        />
      )}
      <Avatar.Icon
        size={24}
        icon={item.notDone ? 'close' : 'check'}
        style={{
          backgroundColor: item.completed
            ? theme.colors.completed
            : item.notDone
              ? theme.colors.error
              : theme.colors.gray,
        }}
        color={item.completed ? theme.colors.blackColor : theme.colors.whiteColor}
      />
      <View style={[styles.timelineContent, { flex: 1 }]}>
        <Text style={styles.timelineText}>{item.title}</Text>
        <Text style={styles.timelineDate}>{item.date ? localDateString(item.date) : 'Not Set'}</Text>
      </View>
    </View>
  );

  const userCommon = userDetails?.roles === 'customer' || userDetails?.roles === 'admin';
  const inspectorUser = Array.isArray(inspectorsData?.getusers?.users)
    ? safeFirst(inspectorsData?.getusers?.users)
    : inspectorsData?.getusers?.users;

  return (
    <>
      <View style={{paddingHorizontal: 20}}>
        {/* Job Details */}
        <JobDetailsSection
          jobDetails={jobDetails}
          notCustomer={notCustomer}
          navigation={navigation}
          setOpenModal={setOpenModal}
          updateScheduledDate={updateScheduledDate}
          allInstallationType={allInstallationType}
          updateInspectorNotes={updateInspectorNotes}
          updateCustomerNotes={updateCustomerNotes}
        />

        {userDetails?.roles === 'admin' && (
          <View style={[styles.innerCard, styles.card]}>
            <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <Text style={homeStyles.inspectorTitle}>{translations?.assignInspector}</Text>
            </View>

            <View>
              {safeFirst(jobDetails?.contractorAssignmentInfo)?.contractorId ? (
                <AssignInspector
                  data={inspectorUser}
                  navigation={navigation}
                  userCommon={userCommon}
                  isInspectorAssignPending={!isInspectorAssigned}
                />
              ) : (
                <Text style={homeStyles.assignInspectorText}>{translations?.notAssignedInspector}</Text>
              )}
            </View>
          </View>
        )}

        {/* Inspector */}
        <InspectorSection
          jobDetails={jobDetails}
          userDetails={userDetails}
          siteAddress={siteAddress}
          isInspectorAssigned={isInspectorAssigned}
          navigation={navigation}
          openModal={openModal}
          setOpenModal={setOpenModal}
          handleImageClick={handleImageClick}
          allExternalLookups={allExternalLookups}
          customerData={customerData}
          inspectorsData={inspectorsData}
          userImageUrl={userImageUrl}
          updateJobStatus={updateJobStatus}
          updateJobStage={updateJobStage}
        />

        {/* Timeline */}
        <View style={styles.card}>
          <List.Section>
            <List.Accordion
              theme={{colors: {background: theme.dark ? theme.colors.surface : theme.colors.whiteColor}}}
              title={translations?.progressTimeline}
              onPress={() => {}}
              titleStyle={styles.accordionTitle}
              titleNumberOfLines={2}
              style={{paddingVertical: 0}}>
              <FlatList
                data={timelineSteps}
                renderItem={renderTimelineItem}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
              />
            </List.Accordion>
          </List.Section>
        </View>
      </View>
      <ActionButtons
        isInspector={isInspector}
        isInspectorAssignPending={isInspectorAssignPending}
        isInspectorAssigned={isInspectorAssigned}
        isAdmin={isAdmin}
        isCustomer={isCustomer}
        isJobCompleted={isJobCompleted}
        navigation={navigation}
        isJobCompletionInfoAvailable={isJobCompletionInfoAvailable}
        allInstallationType={allInstallationType}
        userDetails={userDetails}
        jobDetails={jobDetails}
        resolvedJobDetails={jobDetails}
        handleAcceptJob={handleAcceptJob}
        confirmDecline={confirmDecline}
      />
    </>
  );
};

export default RenderDetails;
