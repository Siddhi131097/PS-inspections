import React, {useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {Surface, Text, useTheme} from 'react-native-paper';
import {CommonActions, getFocusedRouteNameFromRoute} from '@react-navigation/native';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import HomeIcon from '../../../assets/SVG/HomeIcon';
import CreateJobIcon from '../../../assets/SVG/CreateJobIcon';
import ChatIcon from '../../../assets/SVG/ChatIcon';
import AccountIcon from '../../../assets/SVG/AccountIcon';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {isIOS} from '../../../shared/constant';
import ProfileIcon from '../../../assets/SVG/ProfileIcon';
import CustomerIcon from '../../../assets/SVG/CustomerIcon';

const ICON_CONFIG = {
  HomeTab: HomeIcon,
  CustomerTab: CustomerIcon,
  InspectorTab: ProfileIcon,
  ProfileTab: ProfileIcon,
  CreateJobTab: CreateJobIcon,
  ChatListTab: ChatIcon,
  AccountTab: AccountIcon,
};

const LABEL_CONFIG = {
  HomeTab: 'Home',
  CustomerTab: 'Customer',
  InspectorTab: "Inspector",
  ProfileTab: 'Profile',
  CreateJobTab: 'Create Job',
  ChatListTab: 'Chat',
  AccountTab: 'Account',
};

export default function CustomTabBar({...props}) {
  const { state, navigation, userData } = props;
  const [labelWidths, setLabelWidths] = useState({});
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const iosPadding = isIOS ? 10 : 0;
  const tabBarHeight = 70;

  const componentStyles = useThemedStyles(createComponentStyles);
  const {tabBarContainer, tabButton, tabText, activeIndicator} = componentStyles || {};

  // Helper function to determine correct tab label
  const getTabLabel = (routeName, focusedRouteName) => {
    // Only show "Update Job" when this tab is actually focused AND the focused route is UpdateJob
    if (
      routeName === 'CreateJobTab' &&
      focusedRouteName === 'UpdateJob' &&
      state.routes[state.index].name === 'CreateJobTab'
    ) {
      return 'Update Job';
    }
    return LABEL_CONFIG[routeName];
  };

  return (
    <Surface
      style={[
        tabBarContainer,
        {paddingBottom: insets.bottom + iosPadding, height: tabBarHeight + insets.bottom + iosPadding},
      ]}
      elevation="1">
      {state.routes.map((route, idx) => {
        const {key, name, params} = route || {};
        const focusedRouteName = getFocusedRouteNameFromRoute(route);
        const isFocused = state.index === idx;
        const activeColor = isFocused ? theme.colors.primary : theme.colors.gray1;
        const IconComponent = ICON_CONFIG[name];

        // 👇 Hide CreateJobTab if the user is not a customer
        if (name === 'CreateJobTab' && (userData?.roles === 'customer' || userData?.roles === 'customerStaff' || userData?.roles === 'inspector' || userData?.roles === 'admin')) {
          return null;
        }

        // 👇 Hide ProfileTab if the user is not a inspector
        if (name === "ProfileTab" && userData?.roles !== "inspector") {
          return null
        }

        // 👇 Hide CustomerTab And InspectorTab if the user is not an admin
        if ((name === "CustomerTab" || name === "InspectorTab" )&& userData?.roles !== "admin") {
          return null
        }

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            // Check if we're navigating to HomeTab and currently on UpdateJob
            if (name === 'HomeTab') {
              // First, reset the CreateJobTab stack regardless of where we are
              const resetAction = CommonActions.reset({
                index: 0,
                routes: state.routes.map(r => {
                  if (r.name === 'CreateJobTab') {
                    return {
                      ...r,
                      name: 'CreateJobTab',
                      state: {
                        routes: [{name: 'CreateJob'}],
                        index: 0,
                      },
                    };
                  }
                  return r;
                }),
              });

              navigation.dispatch(resetAction);

              // Then navigate to HomeTab
              navigation.navigate('HomeTab');
            }
            // Handle CreateJobTab reset
            else if (name === 'CreateJobTab') {
              // Check if we're already on UpdateJob to avoid unnecessary resets
              const currentRoute = state.routes.find(r => r.name === 'CreateJobTab');
              const currentFocusedRoute = currentRoute ? getFocusedRouteNameFromRoute(currentRoute) : null;

              if (currentFocusedRoute === 'UpdateJob') {
                // If on UpdateJob, reset to CreateJob
                navigation.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'CreateJobTab',
                        state: {
                          routes: [{name: 'CreateJob'}],
                          index: 0,
                        },
                      },
                    ],
                  }),
                );
              } else {
                // Otherwise, just navigate normally
                navigation.navigate('CreateJobTab');
              }
            }
            // Default navigation for other tabs
            else {
              navigation.navigate(name, params);
            }
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: key,
          });
        };

        return (
          <TouchableOpacity key={key} style={tabButton} activeOpacity={0.7} onPress={onPress} onLongPress={onLongPress}>
            <IconComponent color={activeColor} />
            <Text
              style={[tabText, {color: activeColor}]}
              onLayout={event => {
                const {width} = event.nativeEvent.layout;
                setLabelWidths(prev => ({...prev, [name]: width}));
              }}>
              {getTabLabel(name, focusedRouteName)}
            </Text>
            {isFocused && (
              <View
                style={[activeIndicator, {width: (labelWidths[name] || 0) + 1, backgroundColor: theme.colors.primary}]}
              />
            )}
          </TouchableOpacity>
        );
      })}
    </Surface>
  );
}
