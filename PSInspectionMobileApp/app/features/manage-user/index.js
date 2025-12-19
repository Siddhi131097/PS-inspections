import React, {useMemo, useState} from 'react';
import {FlatList, View, Text, TouchableOpacity, StatusBar, SafeAreaView} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import {TextInput, Divider, useTheme} from 'react-native-paper';
import {useQuery} from '@apollo/client';

import UserListItem from './component/userListitem';
import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import SearchIcon from '../../assets/SVG/SearchIcon';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles.js';
import LogoHeader from '../../shared/commonComponents/logoHeader/index.js';
import mainStyle from './style.js';

export default function ManageUser() {
  const {type} = useRoute().params || {};
  const navigation = useNavigation();
  const theme = useTheme();
  const styles = useThemedStyles(mainStyle);

  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  // Filter options and mapped backend values
  const filterOptions = [
    {label: 'All', value: null},
    ...(type !== 'customer' ? [{label: 'Approval Pending', value: 'approvalPending'}] : []),
    {label: 'Active', value: 'active'},
    {label: 'Suspended', value: 'Suspended'},
  ];

  const selectedFilterValue = useMemo(
    () => filterOptions.find(f => f.label === selectedStatus)?.value,
    [selectedStatus],
  );

  const {data, loading, refetch} = useQuery(AllGraphqlConstant.GET_ALL_USER, {
    fetchPolicy: 'cache-and-network',
    variables: {
      roles: type,
      ...(selectedFilterValue !== null && {
        profile: {
          status:
          selectedFilterValue === 'approvalPending'
              ? null
              : selectedFilterValue,
        },
      }),
    },
    skip: !type,
  });
  
  const users = data?.alluserss?.userss || [];

  const filteredUsers = useMemo(() => {
    const search = searchText?.toLowerCase();
    return users.filter(user => {
      const fullName =
      user?.profile?.firstName || user?.profile?.lastName
      ? `${user?.profile?.firstName || ''} ${user?.profile?.lastName || ''}`
      : user?.profile?.name;
      const companyName = fullName ? fullName?.toLowerCase() : user?.companyData?.name?.toLowerCase() ?? user?.company?.name?.toLowerCase();
      
      return companyName?.includes(search);
    });
  }, [users, searchText]);

  const handlePress = (userId, userType) => {
    navigation.navigate('ProfileDetails', {
      userId,
      currentFlow: type,
      userType,
    });
  };

  const renderItem = ({item}) => <UserListItem user={item} type={type} onPress={handlePress} />;

  const showFilterData = () => {
    return (
      <View style={styles.mainWrap}>
        {filterOptions.map(({label}) => (
          <TouchableOpacity
            key={label}
            onPress={() => {
              setSelectedStatus(label);
              setIsFilterVisible(false);
            }}>
            <Text
              style={{
                fontWeight: selectedStatus === label ? '700' : '400',
                color: selectedStatus === label ? theme.colors.primary : theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
                borderBottomColor: '#9F9F9F80',
                borderBottomWidth: 1,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: theme.dark ? theme.colors.blackColor : "#F3F4F6"}]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.whiteColor} />

      <LogoHeader
        navigation={navigation}
        showShadow
        showFilter={true}
        callback={() => setIsFilterVisible(prev => !prev)}
        isFilterVisible={isFilterVisible}
        showNotificationIcon={false}
        externalStyle={{padding: 0, width: 140}}>
        {showFilterData()}
      </LogoHeader>

      {loading ? (
        <LoadingScreen />
      ) : (
        <>
          <View>
            <TextInput
              placeholder={`Search by ${type} name`}
              value={searchText}
              onChangeText={setSearchText}
              mode="outlined"
              placeholderTextColor={theme.colors.gray1}
              outlineColor={theme.colors.gray1}
              activeOutlineColor={theme.colors.gray1}
              left={<TextInput.Icon icon={SearchIcon} style={{backgroundColor: 'transparent'}} />}
              style={styles.inputStyle}
            />
            <Divider style={styles.divider} />
          </View>

          <FlatList
            data={filteredUsers}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            contentContainerStyle={{padding: 20}}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
              ListEmptyComponent={() => (
                <View style={{
                  padding: 16,
                  marginBottom: 12,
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
                  borderColor: theme.dark ? theme.colors.whiteColor : "#00000012"
                }}>
                  <Text style={{
                    ...theme.fonts.ttCommonsProMediumSmall,
                    textTransform: 'capitalize'
                  }}>No User Found!</Text>
                </View>
              )}
          />
        </>
      )}
    </SafeAreaView>
  );
}
