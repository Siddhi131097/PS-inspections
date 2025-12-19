import React, {useEffect, useState, useCallback} from 'react';
import {View, Text} from 'react-native';
import DropDownMenu from '../dropDownMenu';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import {mainStyle} from './style';
import {useSelector} from 'react-redux';

const DropdownComponent = ({data, value, onChange, loading, error}) => {
  const [selectedParent, setSelectedParent] = useState({});
  const [childOptions, setChildOptions] = useState([]);
  const [selectedChild, setSelectedChild] = useState({});
  const styles = useThemedStyles(mainStyle);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const installationTypes = data?.allinstallationTypess?.installationTypess || [];

  // ⏪ Resolve parent & child from ID if value is just a string (childId)
  useEffect(() => {
    if (value?.parent?._id || value?.child?._id) {
      const parent = {
        id: value.parent._id,
        value: value.parent.name,
      };
      setSelectedParent(parent);

      let child;

      if (value?.child?._id) {
        child = {
          id: value?.child?._id,
          value: value?.child?.name,
        };
        setSelectedChild(child);
      }

      const children = installationTypes
        .filter(item => item.parentId === value.parent._id)
        .map(item => ({id: item._id, value: item.name}));

      setChildOptions(children);

      // Optional: if this is needed to sync back to parent
      onChange({parent, child});
    }
  }, [value, installationTypes]);

  // 📍 Parent dropdown options
  const parentOptions = installationTypes
    .filter(item => item.parentId === '0')
    .map(item => ({
      id: item._id,
      value: item.name,
    }));

  // 🎯 On parent change
  const handleParentChange = parent => {
    setSelectedParent(parent);
    setSelectedChild({});
    onChange({parent, child: null});

    const children = installationTypes
      .filter(item => item.parentId === parent.id)
      .map(item => ({id: item._id, value: item.name}));

    setChildOptions(children);
  };

  // 🎯 On child change
  const handleChildChange = child => {
    setSelectedChild(child);
    onChange({parent: selectedParent, child});
  };

  return (
    <View style={styles.spacing}>
      <DropDownMenu
        options={parentOptions}
        value={selectedParent?.value || ''}
        onChange={handleParentChange}
        placeholder="Installation type*"
        error={error?.parent?.value || (typeof error?.message === 'string' && !selectedParent?.id ? error : '')}
      />

      {selectedParent?.id && (
        <DropDownMenu
          options={childOptions}
          value={selectedChild?.value || ''}
          onChange={handleChildChange}
          placeholder="Additional type"
          showClearButton={true}
          error={error?.child || error?.child?.value}
        />
      )}

      {childOptions.length === 0 && selectedParent?.id && !loading && (
        <Text style={styles.noData}>{translations?.noSubTypesAvailable}</Text>
      )}
    </View>
  );
};

export default DropdownComponent;
