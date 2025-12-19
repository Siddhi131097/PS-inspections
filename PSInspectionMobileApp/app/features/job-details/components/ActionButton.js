import React, { useEffect, useMemo, useState } from 'react';
import {View} from 'react-native';
import {Button, useTheme} from 'react-native-paper';
import { useJobDetailsLogic } from '../hook/useJobDetailsLogic';
import { useSelector } from 'react-redux';
import {safeFirst} from '../../../shared/utils/helper/safeArrayAccess';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import createJobStyles from '../../home/subComponent/styles';
import createStyles from '../../home/styles';
import { useToast } from 'react-native-toast-notifications';
import useManualOfflineMode from '../../../shared/hooks/useManualOfflineMode';
import useIsOffline from '../../../shared/hooks/useIsOffline';

const ActionButtons = ({
  isInspector,
  isInspectorAssignPending,
  isInspectorAssigned,
  isAdmin,
  isCustomer,
  isJobCompleted,
  navigation,
  allInstallationType,
  userDetails,
  jobDetails,
  resolvedJobDetails,
  handleAcceptJob,
  confirmDecline
}) => {
  const theme = useTheme();
  const toast = useToast();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const {isManualOffline} = useManualOfflineMode();
  const networkOffline = useIsOffline(isManualOffline);
  const isOffline = useMemo(() => isManualOffline || networkOffline, [isManualOffline, networkOffline]);
  
  const styles = useThemedStyles(createJobStyles);
  const homeStyles = useThemedStyles(createStyles);

  const shouldShowAssignButton =
    userDetails?.roles === 'admin' &&
    (!safeFirst(resolvedJobDetails?.contractorAssignmentInfo)?.contractorId ||
      safeFirst(resolvedJobDetails?.contractorAssignmentInfo)?.contractorId === '');
  
  const isJobNotCompleted = resolvedJobDetails?.stage !== 'Complete'; 
  const isJobCompletionInfoAvailable = resolvedJobDetails?.jobDetail?.length > 0; 
  const [queuedCompletedLocal, setQueuedCompletedLocal] = useState(false);
  const jobId = resolvedJobDetails?._id;
  const queuedCompletedRedux = useSelector(state => Boolean(state?.jobUploadQueue?.pending?.[jobId]));
  const backgroundUploadActive = useSelector(state => Boolean(state?.jobCompletionBackground?.tasks?.[jobId]));
  const { loadingStates } = useJobDetailsLogic({ jobId : resolvedJobDetails?._id, navigation });
  // const isOffline = loadingStates?.isOffline;
  const updateJobAssignmentLoading = loadingStates?.updateJobAssignmentLoading;

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const persisted = await AsyncStorage.getItem('persist:root');
        if (!persisted) return;
        const root = JSON.parse(persisted);
        if (root?.jobUploadQueue) {
          const queueSlice = JSON.parse(root.jobUploadQueue);
          const pending = queueSlice?.pending || {};
          if (isMounted) setQueuedCompletedLocal(Boolean(pending?.[jobId]));
        }
      } catch (_) {}
    })();
    return () => { isMounted = false; };
  }, [jobId]);

  const jobCompleted =
    resolvedJobDetails?.stage === 'Complete' ||
    resolvedJobDetails?.stage === 'Invoiced' ||
    queuedCompletedRedux ||
    queuedCompletedLocal ||
    backgroundUploadActive;
  
  return (
    <>
      {/* Inspector: Accept/Decline Buttons */}
      {/* {isInspector && isInspectorAssignPending && (
        <View style={styles.buttonWrapper}>
        // Accept Job
          <Button
            mode="contained"
            style={[styles.bottomButton, { flex: 1 }]}
            labelStyle={[homeStyles.assignInspectorText, { color: theme.colors.whiteColor }]}
            onPress={handleAcceptJob}
            loading={updateJobAssignmentLoading}
            compact={true}>
            {translations?.acceptTitle}
          </Button>
        // Decline Job
          <Button
            mode="outlined"
            style={styles.bottomButton}
            labelStyle={[homeStyles.assignInspectorText, { color: theme.dark ? theme.colors.whiteColor : theme.colors.primary }]}
            onPress={confirmDecline}
            compact={true}>
            {translations?.declineTitle}
          </Button>
        </View>
      )} */}

      {/* Admin/Customer/Inspector: View Job Completion */}
      {(isAdmin || isCustomer || isInspector) && jobCompleted && (
        <View style={styles.assignInspectorMain}>
          <Button
            mode="outlined"
            style={[styles.bottomButton, {flex: 1}]}
            labelStyle={[
              homeStyles.assignInspectorText,
              {color: theme.dark ? theme.colors.whiteColor : theme.colors.primary},
            ]}
            onPress={() => navigation.navigate('JobCompletionSummary', {jobId: resolvedJobDetails?._id})}
            disabled={!jobCompleted}
            compact={true}>
            {translations?.viewJobCompletionDetails}
          </Button>
        </View>
      )}

      {/* Inspector: Complete Job */}
      {isInspector && !jobCompleted && (
        <View style={styles.assignInspectorMain}>
          <Button
            mode="contained"
            style={[styles.bottomButton]}
            labelStyle={[homeStyles.assignInspectorText, {color: theme.colors.whiteColor}]}
            onPress={() => {
              if(isOffline){
                toast.show(
                  'You’re completing this job in offline mode. To keep your progress secure and ensure everything saves as expected, we recommend selecting photos and videos from your phone’s gallery.',
                  {type: 'warning', placement: 'top',duration:'7000'},
                );
              }
              navigation.navigate('PhotoUpload', {jobId: resolvedJobDetails._id, jobData: resolvedJobDetails});
              // navigation.navigate('JobCompletion', {
              //   jobData: resolvedJobDetails,
              //   allInstallationType,
              // })
            }}
            compact={true}>
            {translations?.completeJob}
          </Button>
          {/* {!isInspectorAssigned && <Button
            mode="outlined"
            style={[styles.bottomButton, { width: '40%' }]}
            labelStyle={[homeStyles.assignInspectorText, { color: theme.dark ? theme.colors.whiteColor : theme.colors.primary }]}
            onPress={confirmDecline}
            compact={true}>
            {translations?.declineTitle}
          </Button>} */}
        </View>
      )}

      {/* Admin: Assign Inspector */}
      {shouldShowAssignButton && (
        <View style={styles.buttonWrap}>
          <Button
            mode="contained"
            style={[homeStyles.assignInspectorButton, {width: '100%'}]}
            labelStyle={[homeStyles.assignInspectorText, {color: theme.colors.whiteColor}]}
            onPress={() =>
              navigation.navigate('selectInspector', {
                jobId: resolvedJobDetails._id,
                simproJobId: resolvedJobDetails?.jobId,
                jobData: jobDetails,
              })
            }
            compact={true}>
            + {translations?.assignInspector}
          </Button>
        </View>
      )}
    </>
  );
};

export default ActionButtons;
