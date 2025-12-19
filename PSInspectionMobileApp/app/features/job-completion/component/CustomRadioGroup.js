import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';

const CustomRadioGroup = ({value, onChange, label, translations = {}}) => {
  const styles = useThemedStyles(mainStyle);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.mainWrap}>
        <TouchableOpacity style={styles.radioButtonContainer} onPress={() => onChange('yes')}>
          <View style={styles.radioCircle}>{value === 'yes' && <View style={styles.selectedDot} />}</View>
          <Text style={styles.label}>{translations?.yes || 'Yes'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.radioButtonContainer} onPress={() => onChange('no')}>
          <View style={styles.radioCircle}>{value === 'no' && <View style={styles.selectedDot} />}</View>
          <Text style={styles.label}>{translations?.no || 'No'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const mainStyle = theme => {
  const styles = StyleSheet.create({
    mainWrap: {
      flexDirection: 'row',
      gap: 10,
    },
    container: {
      gap: 10,
      flexDirection: 'column',
      // gap:20,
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
