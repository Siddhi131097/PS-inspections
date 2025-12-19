import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { useTheme } from 'react-native-paper';
import { callNumber, getCountryCode } from '../../utils/helper/function';

const hasValue = (value) =>
  value !== undefined && value !== null && String(value).trim().length > 0;

const ContactDetails  = ({ translations, primaryContact }) => {
  const theme = useTheme();
  const isDark = theme.dark;
  const colorMain = isDark ? theme.colors.whiteColor : theme.colors.blackColor;
  const surface = isDark ? theme.colors.surface : theme.colors.whiteColor;

  const name = useMemo(() => {
    const title = primaryContact?.title;
    const givenName = primaryContact?.givenName;
    if (hasValue(title) && hasValue(givenName)) return `${title} ${givenName}`;
    if (hasValue(givenName)) return String(givenName);
    if (hasValue(title)) return String(title);
    return null;
  }, [primaryContact?.title, primaryContact?.givenName]);

  const handleEmailPress = (email) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handlePhonePress = (phone) => {
    Linking.openURL(`tel:${phone}`);
  };

  const availableFields = useMemo(() => {
    const fields = [];
    if (name) fields.push({ label: 'Name', value: name, capitalize: true });

    if (hasValue(primaryContact?.email))
      fields.push({ 
        label: 'Email', 
        value: String(primaryContact?.email),
        type: 'email'
      });

    if (hasValue(primaryContact?.workPhone))
      fields.push({ 
        label: 'Work Phone', 
        value: String(primaryContact?.workPhone),
        type: 'phone'
      });

    if (hasValue(primaryContact?.cellPhone))
      fields.push({ 
        label: 'Cell Phone', 
        // Show the raw cell phone value (do not prepend country code)
        value: String(primaryContact?.cellPhone),
        type: 'phone'
      });

    if (hasValue(primaryContact?.altPhone))
      fields.push({ 
        label: 'Alt Phone', 
        value: String(primaryContact?.altPhone),
        type: 'phone'
      });

    if (hasValue(primaryContact?.fax))
      fields.push({ 
        label: 'Fax', 
        value: String(primaryContact?.fax),
        type: 'phone'
      });

    return fields;
    // include stable keys so memoization is correct
  }, [
    name,
    primaryContact?.email,
    primaryContact?.workPhone,
    primaryContact?.cellPhone,
    primaryContact?.altPhone,
    primaryContact?.fax,
  ]);

  const hasAnyContactInfo = useMemo(() => availableFields.length > 0, [availableFields]);

  const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: 'flex-start', alignItems: 'flex-start' },
    card: {
      width: '100%',
      paddingHorizontal: 0,
      paddingVertical: 15,
      backgroundColor: surface,
    },
    heading: {
      marginBottom: 12,
      color: colorMain,
      ...(theme.fonts.ttCommonsProSemiBoldLarge),
      fontSize: 18,
    },
    emptyWrap: { paddingTop: 5, paddingBottom: 0, alignItems: 'flex-start' },
    emptyText: {
      ...(theme.fonts.ttCommonsProMediumLarge),
      color: colorMain,
      fontSize: 16,
      opacity: 0.7,
      textAlign: 'center',
    },
    listWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      alignItems: 'flex-start',
      paddingHorizontal: 4,
    },
    item: {
      flex: 1,
      minWidth: '45%',
      maxWidth: '48%',
      paddingVertical: 8,
      marginBottom: 4,
      marginRight: 8,
    },
    label: {
      ...(theme.fonts.ttCommonsProMediumNormal),
      color: colorMain,
      marginBottom: 5,
    },
    value: {
      ...(theme.fonts.ttCommonsProMediumLarge),
      color: colorMain,
      fontSize: 14,
      opacity: 0.8,
      flexWrap: 'wrap',
    },
    valueCapitalize: {
      textTransform: 'capitalize',
    },
    clickableValue: {
      ...(theme.fonts.ttCommonsProMediumLarge),
      color: theme.colors.secondary,
      fontSize: 14,
      flexWrap: 'wrap',
    },
    scroller: { maxHeight: 330 },
  });

  const renderFieldValue = (field) => {
    if (field.type === 'email') {
      return (
        <TouchableOpacity onPress={() => handleEmailPress(field.value)}>
          <Text
            style={[styles.clickableValue, field.capitalize ? styles.valueCapitalize : null]}
            numberOfLines={2}
            ellipsizeMode="tail"
            selectable
          >
            {field.value}
          </Text>
        </TouchableOpacity>
      );
    }
    
    if (field.type === 'phone') {
      return (
        <TouchableOpacity onPress={() => handlePhonePress(field.value)}>
          <Text
            style={[styles.clickableValue, field.capitalize ? styles.valueCapitalize : null]}
            numberOfLines={2}
            ellipsizeMode="tail"
            selectable
          >
            {field.value}
          </Text>
        </TouchableOpacity>
      );
    }
    
    return (
      <Text
        style={[styles.value, field.capitalize ? styles.valueCapitalize : null]}
        numberOfLines={2}
        ellipsizeMode="tail"
        selectable
      >
        {field.value}
      </Text>
    );
  };

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <Text style={styles.heading}>
          {translations?.jobPrimaryDetails ?? 'Site Primary Contact'}
        </Text>

        <ScrollView style={styles.scroller}>
          {!hasAnyContactInfo ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No primary contact available</Text>
            </View>
          ) : (
            <View style={styles.listWrap}>
              {availableFields.map((field, idx) => (
                <View key={`${field.label}-${idx}`} style={styles.item}>
                  <Text style={styles.label}>{field.label}</Text>
                  {renderFieldValue(field)}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

export default React.memo(ContactDetails);
