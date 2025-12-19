import {Image, View} from 'react-native';
import CustomButton from '../../../shared/commonComponents/customButton';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import createStyles from '../styles';
import Images from '../../../shared/images';
import {useSelector} from 'react-redux';
import {Text} from 'react-native-paper';

export default function NotFound({isCustomer = false, ownText, navigation}) {
  const styles = useThemedStyles(createStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {notFoundSubtitle, notFoundTitle, notFoundButton, notFoundLabel, notFoundMain} = styles;
  return (
    <View style={notFoundMain}>
      <Image source={Images.notFound} style={styles.marginAuto} />
      <Text style={notFoundTitle}>{translations?.noJobsYet}</Text>
      <Text style={notFoundSubtitle}>{ownText ?? translations?.startNewInspection}</Text>
      {/* {isCustomer && (
        <CustomButton
          title={`+ ${translations?.createNewJob}`}
          style={notFoundButton}
          labelStyle={notFoundLabel}
          onPress={() => {
            navigation.navigate('CreateJobTab', {screen: 'CreateJob'});
          }}
        />
      )} */}
    </View>
  );
}
