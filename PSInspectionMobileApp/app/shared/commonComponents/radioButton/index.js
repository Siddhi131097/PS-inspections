import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import useThemedStyles from '../../utils/theme/useThemedStyles';

const CustomRadioGroup = ({accountType, setAccountType, translations}) => {
  const styles = useThemedStyles(mainStyle);
  return (
    <View style={[styles.container]}>
      <TouchableOpacity style={styles.radioButtonContainer} onPress={() => setAccountType('Individual')}>
        <View style={styles.radioCircle}>{accountType === 'Individual' && <View style={styles.selectedDot} />}</View>
        <Text style={styles.label}>{translations?.individualCustomer}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.radioButtonContainer} onPress={() => setAccountType('Business')}>
        <View style={styles.radioCircle}>{accountType === 'Business' && <View style={styles.selectedDot} />}</View>
        <Text style={styles.label}>{translations?.businessCustomer}</Text>
      </TouchableOpacity>
    </View>
  );
};

const mainStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      gap: 10,
      flexDirection: 'row',
      gap: 20,
      paddingLeft: 3,
    },
    radioButtonContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
    },
    radioCircle: {
      height: 20,
      width: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    selectedDot: {
      height: 10,
      width: 10,
      borderRadius: 5,
      backgroundColor: theme.colors.primary,
    },
    label: {
      fontSize: 16,
      color: '#333',
    },
  });
  return styles;
};

export default CustomRadioGroup;
