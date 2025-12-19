import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  BackHandler,
  FlatList,
  InteractionManager,
  RefreshControl,
  SafeAreaView,
  View,
} from 'react-native';
import {IconButton, Text, useTheme} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useMutation, useQuery} from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import debounce from 'lodash.debounce';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import ScreenHeader from './components/screenHeader';
import NotificationGroup from './components/notificationGroup';
import {groupNotificationsByDate} from '../../shared/utils/helper/function';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';

const PAGE_LIMIT = 10;

export default function Notifications({navigation}) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations?.[appLanguage] || {};
  const theme = useTheme();
  const styles = useThemedStyles(createComponentStyles);

  const [userId, setUserId] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [interactionDone, setInteractionDone] = useState(false);

  const loadMoreRef = useRef(null);

  const [updateNotification] = useMutation(AllGraphqlConstant.UPDATE_NOTIFICATION);
  const [deleteNotification] = useMutation(AllGraphqlConstant.DELETE_NOTIFICATION);
  const [updateAllNotification] = useMutation(AllGraphqlConstant.UPDATE_ALL_NOTIFICATION);

  const {
    data: notificationsData,
    loading,
    refetch,
    fetchMore,
  } = useQuery(AllGraphqlConstant.GET_USER_NOTIFICATION, {
    variables: {userId, limit: PAGE_LIMIT, skip: 0, sort: {date: -1}},
    skip: !userId,
    fetchPolicy: 'network-only',
  });

  const notificationData = notificationsData?.allnotificationss?.notificationss || [];

  // ─────────────────────────────────────────────
  // Get userId from storage
  useEffect(() => {
    (async () => {
      const id = await AsyncStorage.getItem('userId');
      setUserId(id);
    })();
  }, []);

  // ─────────────────────────────────────────────
  // Interaction delay
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setInteractionDone(true);
    });
    return () => task.cancel();
  }, []);

  // ─────────────────────────────────────────────
  // Back handler with fetching block
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (isFetchingMore) return true;
        navigation.reset({index: 0, routes: [{name: 'HomeTab', params: {screen: 'Home'}}]});
        return true;
      });
      return () => subscription.remove();
    }, [isFetchingMore])
  );

  // ─────────────────────────────────────────────
  // Refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  }, [refetch]);

  // ─────────────────────────────────────────────
  // Load more with debounce and ref
  useEffect(() => {
    loadMoreRef.current = debounce(async () => {
      if (loading || isFetchingMore || !hasMore || !userId) return;

      setIsFetchingMore(true);
      const nextPage = page + 1;

      try {
        const {data: moreData} = await fetchMore({
          variables: {
            userId,
            limit: PAGE_LIMIT,
            skip: (nextPage - 1) * PAGE_LIMIT,
          },
          updateQuery: (prev, {fetchMoreResult}) => {
            if (!fetchMoreResult?.allnotificationss) return prev;
            const prevNotifs = prev.allnotificationss.notificationss || [];
            const newNotifs = fetchMoreResult.allnotificationss.notificationss || [];

            return {
              ...prev,
              allnotificationss: {
                ...prev.allnotificationss,
                notificationss: [...prevNotifs, ...newNotifs],
              },
            };
          },
        });

        const fetchedCount = moreData?.allnotificationss?.notificationss?.length || 0;
        if (fetchedCount < PAGE_LIMIT) setHasMore(false);
        setPage(nextPage);
      } catch (err) {
        console.error('Load more notifications failed:', err);
      } finally {
        setIsFetchingMore(false);
      }
    }, 300);

    return () => loadMoreRef.current?.cancel?.();
  }, [page, loading, isFetchingMore, hasMore, userId, fetchMore]);

  const handleLoadMore = () => {
    loadMoreRef.current?.();
  };

  // ─────────────────────────────────────────────
  // Actions
  const handleMarkAsRead = async (notificationId, markedAsRead) => {
    await updateNotification({variables: {id: notificationId, updates: {markAsRead: markedAsRead}}});
    refetch();
  };

  const handleClearNotification = async notificationId => {
    await deleteNotification({variables: {id: notificationId}});
    refetch();
  };

  const handleAllMarkAsRead = async () => {
    try {
      await updateAllNotification({
        variables: {
          match: {userId},
          updates: {markAsRead: true, userId},
        },
      });
      refetch();
    } catch (error) {
      throw error
    }
  };

  // ─────────────────────────────────────────────
  // Render
  const groupedNotifications = groupNotificationsByDate(notificationData);

  return (
    <SafeAreaView style={styles.flex1}>
      <ScreenHeader navigation={navigation} callback={handleAllMarkAsRead} />

      {!userId || loading ? (
        <LoadingScreen />
      ) : (
        <View style={styles.mainContainer}>
          {notificationData.length === 0 ? (
            <View style={styles.mainIconWrap}>
              <IconButton icon="message-bulleted-off" iconColor={theme.colors.blackColor} size={170} containerColor='transparent'/>
              <Text style={styles.iconText}>{translations?.noNotification}</Text>
            </View>
          ) : (
            interactionDone && (
              <FlatList
                data={Object.entries(groupedNotifications)}
                keyExtractor={([title, items], index) => `${index}`}
                renderItem={({item: [title, items]}) => (
                  <NotificationGroup
                    title={title}
                    notifications={items}
                    handleMarkAsRead={handleMarkAsRead}
                    handleClearNotification={handleClearNotification}
                  />
                )}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                style={styles.listStyle}
                onEndReachedThreshold={0.5}
                onEndReached={handleLoadMore}
                showsVerticalScrollIndicator={false}
                ListFooterComponent={isFetchingMore ? <LoadingScreen /> : null}
              />
            )
          )}
        </View>
      )}
    </SafeAreaView>
  );
}
