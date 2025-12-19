import React, {useContext, useMemo} from 'react';
import {View, SafeAreaView, FlatList, StyleSheet} from 'react-native';
import {useSelector} from 'react-redux';
import {useToast} from 'react-native-toast-notifications';
import {ActivityIndicator} from 'react-native-paper';

import HeaderBar from './components/HeaderBar';
import ActionButtons from './components/ActionButton';
import ShowImageModal from '../../shared/commonComponents/showImageModal';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createJobStyles from '../home/subComponent/styles';
import createStyles from '../home/styles';
import createCommonStyle from '../../shared/commonStyles';
import {ThemeContext} from '../../shared/utils/theme/themeContext';
import {useJobDetailsLogic} from './hook/useJobDetailsLogic';
import RenderDetails from './components/RenderDetails';
import {safeFirst} from '../../shared/utils/helper/safeArrayAccess';
import ConfirmationBottomSheet from '../account/components/logoutButton/component/ConfirmationBottomSheet';

const JobDetailsScreen = ({navigation, route}) => {
  const {jobId} = route?.params || {};

  const userDetails = useSelector(state => state.users.userDetails);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const toast = useToast();
  const styles = useThemedStyles(createJobStyles);
  const homeStyles = useThemedStyles(createStyles);
  const {currentTheme} = useContext(ThemeContext);
  const commonStyles = createCommonStyle(currentTheme);
  const {flexContainer} = commonStyles;

  const {
    bottomSheetModalRef,
    isModalVisible,
    setIsModalVisible,
    selectedImage,
    imageArray,
    resolvedJobDetails,
    resolvedSite,
    handleDeclineJob,
    jobAssignmentsData,
    loadingStates,
    handleAcceptJob,
    confirmDecline,
    handleImageClick,
    allInstallationType,
    allExternalLookups,
    checklistData,
    customerData,
    inspectorsData,
    userImageUrl,
    openModal,
    setOpenModal,
    updateJobStatus,
    updateJobStage,
    updateInspectorNotes,
    updateCustomerNotes,
    updateScheduledDate,
  } = useJobDetailsLogic({jobId, navigation, toast});
  const isCustomer = userDetails?.roles === 'customer' || userDetails?.roles === 'customerStaff';
  const isInspector = userDetails?.roles === 'inspector';
  const isAdmin = userDetails?.roles === 'admin';
  const isCustomerOrAdmin = isCustomer || isAdmin;
  const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';
  const isCreatorOfJob = userDetails?._id?.trim() === jobId?.customerId?.trim();

  const isJobCompletionInfoAvailable = resolvedJobDetails?.jobInfo?.length > 0;
  const isJobCompleted = resolvedJobDetails?.status === 'Complete';
  const firstJobAssignment = safeFirst(jobAssignmentsData?.alljobAssignmentss?.jobAssignmentss);
  const isInspectorAssignPending = firstJobAssignment?.status === 'assigned';
  const isInspectorAssigned = firstJobAssignment?.status === 'accepted';
  const notCustomer = !isCustomerOrAdmin && isInspectorAssignPending;

  const computedValues = useMemo(() => {
    const isCustomer = userDetails?.roles === 'customer' || userDetails?.roles === 'customerStaff';
    const isInspector = userDetails?.roles === 'inspector';
    const isAdmin = userDetails?.roles === 'admin';
    const isCustomerOrAdmin = isCustomer || isAdmin;
    const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';
    const isCreatorOfJob = userDetails?._id?.trim() === jobId?.customerId?.trim();

    const isJobCompletionInfoAvailable = resolvedJobDetails?.jobDetail?.length > 0;
    const isJobCompleted = resolvedJobDetails?.status === 'Complete';
    const firstJobAssignment = safeFirst(jobAssignmentsData?.alljobAssignmentss?.jobAssignmentss);
    const isInspectorAssignPending =
      firstJobAssignment?.status === 'assigned';
      const isInspectorAssigned = firstJobAssignment?.status === 'accepted';
    const notCustomer = !isCustomerOrAdmin && isInspectorAssignPending;

    return {
      isCustomer,
      isInspector,
      isAdmin,
      isCustomerOrAdmin,
      isBusinessCustomer,
      isCreatorOfJob,
      isJobCompletionInfoAvailable,
      isJobCompleted,
      isInspectorAssignPending,
      isInspectorAssigned,
      notCustomer,
    };
  }, [userDetails, jobId, resolvedJobDetails, jobAssignmentsData]);

  const isLoading = useMemo(() => {
    const hasDataToShow = resolvedJobDetails && resolvedJobDetails._id;
    
    // Only show loader if we don't have data AND we're loading
    if (hasDataToShow) {
      // Only show loader for blocking operations, not background refetches
      return [
        loadingStates.mainLoading,
        loadingStates.updateJobLoading,
        loadingStates.updateJobAssignmentLoading,
        loadingStates.SendNotificationLoading,
      ].some(Boolean);
    }
    
    // No data available - show loader if loading
    return [
      !resolvedJobDetails,
      !resolvedJobDetails?._id,
      loadingStates.mainLoading,
      loadingStates.loading,
      loadingStates.updateJobLoading,
      loadingStates.updateJobAssignmentLoading,
      loadingStates.SendNotificationLoading,
    ].some(Boolean);
  }, [resolvedJobDetails, loadingStates]);

  if (isModalVisible) {
    return (
      <ShowImageModal
        showModal={isModalVisible}
        setModal={setIsModalVisible}
        selectedImage={selectedImage}
        allImages={imageArray}
      />
    );
  }

  const hasResolvedJob = Boolean(resolvedJobDetails?._id);
  const showBlockingLoader = !loadingStates.isOffline && !hasResolvedJob && isLoading;
  const showInlineLoader = !loadingStates.isOffline && hasResolvedJob && isLoading;

  if (showBlockingLoader) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaView style={flexContainer}>
      {showInlineLoader && (
        <View pointerEvents="none" style={inlineLoaderStyles.loadingOverlay}>
          <ActivityIndicator size="small" color={currentTheme?.colors?.primary || '#007AFF'} />
        </View>
      )}
      <View style={styles.container}>
        <HeaderBar
          navigation={navigation}
          translations={translations}
          isInspector={computedValues.isInspector}
          isCustomer={computedValues.isCustomer}
          notCustomer={computedValues.notCustomer}
          isInspectorAssigned={computedValues.isInspectorAssigned}
          isCreatorOfJob={computedValues.isCreatorOfJob}
          toast={toast}
          jobId={jobId}
          resolvedJobDetails={resolvedJobDetails}
        />

        <FlatList
          data={[1]}
          style={styles.mainSection}
          removeClippedSubviews={false}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          windowSize={2}
          renderItem={() => (
            <RenderDetails
              jobDetails={resolvedJobDetails}
              siteAddress={resolvedSite}
              navigation={navigation}
              handleImageClick={handleImageClick}
              {...computedValues}
              allInstallationType={allInstallationType}
              allExternalLookups={allExternalLookups}
              checklistData={checklistData}
              customerData={customerData}
              inspectorsData={inspectorsData}
              userImageUrl={userImageUrl}
              jobAssignmentsData={jobAssignmentsData}
              openModal={openModal}
              setOpenModal={setOpenModal}
              updateJobStatus={updateJobStatus}
              updateJobStage={updateJobStage}
              updateInspectorNotes={updateInspectorNotes}
              updateCustomerNotes={updateCustomerNotes}
              updateScheduledDate={updateScheduledDate}
              isInspector={isInspector}
              isCustomer={isCustomer}
              isJobCompleted={isJobCompleted}
              isJobCompletionInfoAvailable={isJobCompletionInfoAvailable}
              resolvedJobDetails={resolvedJobDetails}
              handleAcceptJob={handleAcceptJob}
              confirmDecline={confirmDecline}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
        />
        
        <ConfirmationBottomSheet
          ref={bottomSheetModalRef}
          buttonText={translations?.declineTitle}
          title={translations?.declineJobTitle}
          subTitle={translations?.declineJob}
          onConfirm={() => handleDeclineJob(userDetails?._id)}
        />
      </View>
    </SafeAreaView>
  );
};

export default JobDetailsScreen;

const inlineLoaderStyles = StyleSheet.create({
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 82,
    zIndex: 10,
  },
});
