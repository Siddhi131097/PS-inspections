import React from 'react';
import {SafeAreaView, ScrollView, StatusBar, View} from 'react-native';
import {List, Text, useTheme} from 'react-native-paper';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import {useSelector} from 'react-redux';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './style';
import {useQuery} from '@apollo/client';
import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';

export default function FAQ({navigation}) {
  const theme = useTheme();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const userDetails = useSelector(state => state.users.userDetails);

  const componentStyles = useThemedStyles(createComponentStyles);
  const {flex1, container, accordion, title, answer} = componentStyles || {};

  // const {data: faqs, isLoading} = useGetFaqQuery();
  const visibleTo =
    userDetails?.roles === 'customerStaff'
      ? 'customer'
      : userDetails?.roles || undefined;

  const {data, loading: isLoading} = useQuery(AllGraphqlConstant.GET_ALL_FAQS, {
    variables: {
      visibleTo,
    },
  });

  if (isLoading) {
    return <LoadingScreen />;
  }

  const faqs = data?.allfaqss?.faqss || [];
  
  return (
    <SafeAreaView style={flex1}>
      <StatusBar barStyle={'dark-content'} backgroundColor={theme.colors.whiteColor} />
      <CommonAppBarHeader title={translations?.FAQ} navigation={navigation} showShadow />

      <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} style={container}>
        {isLoading ? (
          <LoadingScreen />
        ) : faqs?.length === 0 ? (
          <View
            style={{
              padding: 16,
              marginBottom: 12,
              marginTop: 20,
              borderRadius: 8,
              backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              shadowColor: '#00000010',
              shadowOpacity: 0.1,
              shadowRadius: 6,
              elevation: 2,
              borderWidth: 1,
              borderColor: theme.dark ? theme.colors.whiteColor : '#00000012',
            }}>
            <Text
              style={{
                ...theme.fonts.ttCommonsProMediumSmall,
                textTransform: 'capitalize',
              }}>
              No Faqs Found!
            </Text>
          </View>
        ) : (
          faqs?.map((faq, index) => (
            <List.Accordion
              key={index}
              title={faq.question}
              titleNumberOfLines={3}
              titleStyle={title}
              style={accordion}>
              <List.Item title={faq.answer} titleNumberOfLines={10} style={answer} />
            </List.Accordion>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
