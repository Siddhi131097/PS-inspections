import React from 'react';
import {TouchableWithoutFeedback} from 'react-native';
import CommonAppBarHeader from '../../../shared/commonComponents/commonAppBarHeader';
import EditIcon from '../../../assets/SVG/EditIcon';

const HeaderBar = ({
  navigation,
  translations,
  isInspector,
  isCustomer,
  notCustomer,
  isInspectorAssigned,
  isCreatorOfJob,
  toast,
  jobId,
  resolvedJobDetails,
}) => {
  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({index: 0, routes: [{name: 'HomeTab', params: {screen: 'Home'}}]});
    }
  };

  const handleEditPress = () => {
    if (isCustomer && isInspectorAssigned && isCreatorOfJob) {
      toast.show(translations?.editingRestrictedMessage, {type: 'danger'});
    } else {
      navigation.navigate('CreateJobTab', {
        screen: 'UpdateJob',
        params: { jobId, siteId: resolvedJobDetails?.siteId },
      });
    }
  };

  return (
    <CommonAppBarHeader navigation={navigation} title={translations?.jobDetails} handleBackNavigation={handleBack} showShadow>
      {!isInspector && !isCustomer && (
        <TouchableWithoutFeedback onPress={handleEditPress} disabled={notCustomer}>
          <EditIcon style={[{marginRight: 12}, notCustomer && {opacity: 0.5}]} />
        </TouchableWithoutFeedback>
      )}
    </CommonAppBarHeader>
  );
};

export default HeaderBar;
