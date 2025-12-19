import React from 'react';
import { Text, View } from 'react-native';
import { getStatusInfo } from '../../../shared/utils/helper/function';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import createStyles from '../styles';

const JobStatusChip = ({ status = 'pending', externalStyle }) => {
  const statusInfo = getStatusInfo(status);

  if (!statusInfo) return null;

  const { icon: Icon, style, text, statusText } = statusInfo;
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.chip, styles[text], externalStyle]}>
      <Icon />
      <Text style={styles[style]}>{statusText}</Text>
    </View>
  );
};

export default JobStatusChip;
