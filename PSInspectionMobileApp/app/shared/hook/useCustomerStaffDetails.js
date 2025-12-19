import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import AllGraphqlConstant from '../graphQl/allGraphQlConstants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useQuery} from '@apollo/client';
import {safeFirst} from '../utils/helper/safeArrayAccess';

export default function useCustomerStaffDetails() {
  const [customerStaffId, setCustomerStaffId] = useState(null);
  const userDetails = useSelector(state => state.users.userDetails);

  const {data, loading, error, refetch} = useQuery(AllGraphqlConstant.CUSTOMER_STAFF_DETAILS, {
    variables: {
      profile: {
        parentCustomerId: userDetails?._id,
      },
    },
    skip: !customerStaffId,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    const getCustomerStaff = async () => {
      try {
        const id = await AsyncStorage.getItem('customerStaffId');
        if (id) {
          setCustomerStaffId(id);
        }
      } catch (err) {
        console.error('Error loading customerStaffId:', err);
      }
    };

    getCustomerStaff();
  }, []);

  return {
    customerStaffId,
    customerStaffData: safeFirst(data?.allusers?.users),
    loading,
    error,
    refetch,
  };
}
