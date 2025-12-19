import {IconButton} from 'react-native-paper';
import FilterIcon from '../../../assets/SVG/FilterIcon';
import {StyleSheet, View} from 'react-native';
import useThemedStyles from '../../utils/theme/useThemedStyles';

export default function FilterSelection({showFilter, setIsFilterVisible, isFilterVisible, children}) {
  // const [isFilterVisible, setIsFilterVisible] = useState(false);
  const styles = useThemedStyles(filterStyle);
  return (
    <>
      {showFilter && (
        <IconButton
          icon={() => <FilterIcon />}
          containerColor='transparent'
          onPress={() => {
            setIsFilterVisible(prev => !prev);
          }}
          style={styles.filterButton}
        />
      )}
      {isFilterVisible && <View style={styles.filterContainer}>{children}</View>}
    </>
  );
}

const filterStyle = theme => {
  const styles = StyleSheet.create({
    filterButton: {
      marginRight: 10,
    },
    filterContainer: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      position: 'absolute',
      top: 50,
      right: 25,
      zIndex: 2,
      borderRadius: 8,
      padding: 10,
      borderColor: theme.colors.gray1,
      borderWidth: 1,
    },
  });
  return styles;
};
