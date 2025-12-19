import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {ActivityIndicator, Divider, Text, TextInput} from 'react-native-paper';

import {BottomSheetFlatList} from '@gorhom/bottom-sheet';

import {useSelector, useDispatch} from 'react-redux';

import debounce from 'lodash.debounce';

import {fetchSuggestionsAction} from '../../../../shared/api/location';
import {setAddress} from '../../../../shared/store/slices/locationSlice';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import {ThemeContext} from '../../../../shared/utils/theme/themeContext';

import RecentLocationItem from '../recentLocationItem';
import CurrentLocationIcon from '../../../../assets/SVG/CurrentLocationIcon';

function NoLocationsFound() {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);

  return (
    <View style={componentStyles.noLocationsFound}>
      <Text>{translations?.noLocationsFound}</Text>
    </View>
  );
}

function renderContent({
  isUserHasSearched,
  loading,
  filteredLocations,
  componentStyles,
  renderDividerForFlatList,
  onClose,
  translations,
}) {
  const {noLocationsFound, centerElement, flex1, flatListContentStyle} = componentStyles;

  if (!isUserHasSearched.current) {
    return (
      <View style={noLocationsFound}>
        <Text>{translations?.searchAnyLocations}</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[centerElement, flex1]}>
        <ActivityIndicator size="small" />
      </View>
    );
  }

  if (filteredLocations?.length === 0) {
    return <NoLocationsFound />;
  }

  return (
    <BottomSheetFlatList
      data={filteredLocations}
      keyExtractor={item => item.placeId}
      renderItem={({item}) => <RecentLocationItem item={item} onClose={onClose} />}
      ItemSeparatorComponent={renderDividerForFlatList}
      showsVerticalScrollIndicator={true}
      contentContainerStyle={flatListContentStyle}
      keyboardShouldPersistTaps="always"
    />
  );
}

export default function LocationChangeBottomSheet({onClose}) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const userLocation = useSelector(state => state.location.userLocation);

  const dispatch = useDispatch();

  const [searchQuery, setSearchQuery] = useState('');
  const [listData, setListData] = useState([]);
  const [loading, setLoading] = useState(false);

  const isUserHasSearched = useRef(false);
  const cachedSuggestions = useRef({});

  const componentStyles = useThemedStyles(createComponentStyles);
  const {
    searchLocationContainer,
    searchInputStyle,
    searchInputOutlineStyle,
    searchInputContentStyle,
    currentLocationButton,
    currentLocationText,
    divider,
    dividerContainerStyleFlatList,
    dividerStyleForFlatList,
    flex1,
    gray1,
  } = componentStyles || {};

  const handleInputChange = text => {
    setSearchQuery(text.trim() ? text : '');
    isUserHasSearched.current = true;
  };

  const fetchSuggestions = async (query, location) => {
    setLoading(true);

    if (cachedSuggestions?.current?.[query]) {
      setListData(cachedSuggestions?.current?.[query]);
      setLoading(false);
    } else {
      fetchSuggestionsAction({query, currentLocation: location})
        .then(res => {
          cachedSuggestions.current[query] = res;
          setListData(res);
        })
        .catch(error => {
          console.log('%c Line:51 🍷 error', 'color:#4fff4B', error);
          setListData([]);
        })
        .finally(() => setLoading(false));
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFetchSuggestions = useCallback(debounce(fetchSuggestions, 500), []);

  const handleUseCurrentLocation = () => {
    dispatch(setAddress(userLocation));
    onClose();
  };

  const renderDividerForFlatList = useCallback(
    () => (
      <View style={dividerContainerStyleFlatList}>
        <Divider style={dividerStyleForFlatList} />
      </View>
    ),

    [dividerContainerStyleFlatList, dividerStyleForFlatList],
  );

  useEffect(() => {
    if (searchQuery?.length > 0) {
      setLoading(true);
      debouncedFetchSuggestions(searchQuery, userLocation);
    } else {
      debouncedFetchSuggestions.cancel();
      setListData([]);
      setLoading(false);
    }
  }, [debouncedFetchSuggestions, searchQuery, userLocation]);

  return (
    <View style={flex1}>
      <View style={searchLocationContainer}>
        <TextInput
          mode="outlined"
          left={<TextInput.Icon icon="magnify" size={20} />}
          placeholder={translations?.searchForYourLocations}
          value={searchQuery}
          onChangeText={handleInputChange}
          style={searchInputStyle}
          contentStyle={searchInputContentStyle}
          outlineStyle={searchInputOutlineStyle}
        />

        <TouchableOpacity style={currentLocationButton} onPress={handleUseCurrentLocation}>
          <CurrentLocationIcon />
          <Text style={currentLocationText}>{translations?.useCurrentLocation}</Text>
        </TouchableOpacity>
      </View>

      <Divider style={divider} />

      <View style={flex1}>
        {renderContent({
          isUserHasSearched,
          loading,
          filteredLocations: listData,
          componentStyles,
          renderDividerForFlatList,
          onClose,
          translations,
        })}
      </View>
    </View>
  );
}
