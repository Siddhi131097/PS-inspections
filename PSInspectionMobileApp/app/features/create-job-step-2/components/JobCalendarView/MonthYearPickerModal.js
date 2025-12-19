import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Icon, useTheme, Button } from 'react-native-paper';
import { useSelector } from 'react-redux';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import CustomButton from '../../../../shared/commonComponents/customButton';

export default function MonthYearPickerModal({
  visible,
  onClose,
  onSelect,
  initialYear,
  initialMonth,
}) {
  const theme = useTheme();
  const styles = useThemedStyles(baseStyles);
  const { rawTranslations, appLanguage } = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const [selectedYear, setSelectedYear] = useState(initialYear || new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(initialMonth || new Date().getMonth() + 1);

  // Update selected values when initial values change
  useEffect(() => {
    if (initialYear) setSelectedYear(initialYear);
    if (initialMonth) setSelectedMonth(initialMonth);
  }, [initialYear, initialMonth]);

  // Generate years list (current year ± 10 years)
  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const yearsList = [];
    for (let i = currentYear - 10; i <= currentYear + 10; i++) {
      yearsList.push(i);
    }
    return yearsList;
  }, []);

  // Generate months list
  const months = useMemo(() => {
    return [
      { value: 1, label: translations?.january || 'January' },
      { value: 2, label: translations?.february || 'February' },
      { value: 3, label: translations?.march || 'March' },
      { value: 4, label: translations?.april || 'April' },
      { value: 5, label: translations?.may || 'May' },
      { value: 6, label: translations?.june || 'June' },
      { value: 7, label: translations?.july || 'July' },
      { value: 8, label: translations?.august || 'August' },
      { value: 9, label: translations?.september || 'September' },
      { value: 10, label: translations?.october || 'October' },
      { value: 11, label: translations?.november || 'November' },
      { value: 12, label: translations?.december || 'December' },
    ];
  }, [translations]);

  // Handle month/year selection
  const handleSelect = useCallback(() => {
    if (onSelect) {
      onSelect(selectedYear, selectedMonth);
    }
    onClose();
  }, [selectedYear, selectedMonth, onSelect, onClose]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.modalContainer}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{translations?.selectMonthYear || 'Select Month & Year'}</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Icon source="close" size={24} color={theme.colors.onSurface} />
                </TouchableOpacity>
              </View>

              {/* Picker Container - Side by Side */}
              <View style={styles.pickerContainer}>
                {/* Year Selection */}
                <View style={styles.pickerSection}>
                  <View style={styles.pickerLabelContainer}>
                    <Icon source="calendar-outline" size={18} color={theme.colors.primary} />
                    <Text style={styles.pickerLabel}>{translations?.year || 'Year'}</Text>
                  </View>
                  <View style={styles.pickerScrollContainer}>
                    <ScrollView
                      style={styles.pickerScrollView}
                      contentContainerStyle={styles.pickerScrollContent}
                      showsVerticalScrollIndicator={false}
                      nestedScrollEnabled={true}>
                      {years.map(year => (
                        <TouchableOpacity
                          key={year}
                          style={[styles.pickerItem, selectedYear === year && styles.pickerItemSelected]}
                          onPress={() => setSelectedYear(year)}
                          activeOpacity={0.7}>
                          <View style={styles.pickerItemContent}>
                            <Text
                              style={[styles.pickerItemText, selectedYear === year && styles.pickerItemTextSelected]}>
                              {year}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>

                {/* Month Selection */}
                <View style={styles.pickerSection}>
                  <View style={styles.pickerLabelContainer}>
                    <Icon source="calendar-range" size={18} color={theme.colors.primary} />
                    <Text style={styles.pickerLabel}>{translations?.month || 'Month'}</Text>
                  </View>
                  <View style={styles.pickerScrollContainer}>
                    <ScrollView
                      style={styles.pickerScrollView}
                      contentContainerStyle={styles.pickerScrollContent}
                      showsVerticalScrollIndicator={false}
                      nestedScrollEnabled={true}>
                      {months.map(month => (
                        <TouchableOpacity
                          key={month.value}
                          style={[styles.pickerItem, selectedMonth === month.value && styles.pickerItemSelected]}
                          onPress={() => setSelectedMonth(month.value)}
                          activeOpacity={0.7}>
                          <View style={styles.pickerItemContent}>
                            <Text
                              style={[
                                styles.pickerItemText,
                                selectedMonth === month.value && styles.pickerItemTextSelected,
                              ]}>
                              {month.label}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.modalActions}>
                <CustomButton
                  title={translations?.cancel || 'Cancel'}
                  onPress={onClose}
                  style={[
                    styles.modalButton,
                    {backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.colors.gray1},
                  ]}
                  labelStyle={[
                    styles.modalButtonLabel,
                    {color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor},
                  ]}
                />
                <CustomButton
                  title={translations?.select || 'Select'}
                  onPress={handleSelect}
                  style={styles.modalButton}
                  labelStyle={styles.modalButtonLabel}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const baseStyles = theme =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContainer: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderRadius: 20,
      padding: 0,
      width: '100%',
      maxWidth: 500,
      maxHeight: '85%',
      shadowColor: theme.dark ? theme.colors.blackColor : '#000',
      shadowOffset: {width: 0, height: 10},
      shadowOpacity: theme.dark ? 0.5 : 0.3,
      shadowRadius: 20,
      elevation: 10,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingTop: 24,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outline || theme.colors.gray1 || '#e0e0e0',
    },
    modalTitle: {
      ...theme.fonts?.ttCommonsProSemiBoldLarge,
      color: theme.colors.onSurface,
      flex: 1,
    },
    closeButton: {
      padding: 4,
      borderRadius: 20,
      backgroundColor: theme.colors.surfaceVariant || (theme.dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'),
    },
    pickerContainer: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 20,
      gap: 12,
    },
    pickerSection: {
      flex: 1,
    },
    pickerLabelContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      gap: 8,
    },
    pickerLabel: {
      ...theme.fonts?.ttCommonsProSemiBoldNormal,
      color: theme.colors.onSurface,
    },
    pickerScrollContainer: {
      borderWidth: 1.5,
      borderColor: theme.colors.gray1 || '#e0e0e0',
      borderRadius: 12,
      backgroundColor: theme.dark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
      overflow: 'hidden',
    },
    pickerScrollView: {
      maxHeight: 280,
    },
    pickerScrollContent: {
      paddingVertical: 4,
    },
    pickerItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 12,
      marginHorizontal: 4,
      marginVertical: 2,
      borderRadius: 8,
    },
    pickerItemSelected: {
      backgroundColor: theme.dark ? theme.colors.primary + '20' : theme.colors.primary + '15',
    },
    pickerItemContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      gap: 12,
    },
    pickerItemIndicator: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: 'transparent',
    },
    pickerItemIndicatorSelected: {
      width: 6,
      height: 20,
      borderRadius: 3,
      backgroundColor: theme.colors.primary,
    },
    pickerItemText: {
      ...theme.fonts?.ttCommonsProSemiBoldNormal,
      color: theme.colors.onSurface,
      paddingLeft: 5
    },
    pickerItemTextSelected: {
      ...theme.fonts?.ttCommonsProSemiBoldNormal,
      color: theme.colors.primary,
    },
    modalActions: {
      flexDirection: 'row',
      gap: 20,
      padding: 20,
      paddingTop: 0,
    },
    modalButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 8,
      flexGrow: 1,
    },
    modalButtonLabel: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      color: theme.colors.whiteColor,
      lineHeight: 22,
    },
  });

