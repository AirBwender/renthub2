import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { PaymentListScreen } from '../screens/payments/PaymentListScreen';
import { PaymentDetailScreen } from '../screens/payments/PaymentDetailScreen';
import { MGIMockScreen } from '../screens/payments/MGIMockScreen';
import { ReceiptUploadScreen } from '../screens/payments/ReceiptUploadScreen';
import { useCurrentUser } from '../state/AuthContext';
import { FirestoreService } from '../services/FirestoreService';
import type { Payment } from '../types/models';

export type PaymentItem = { payment: Payment; landlordId: string };

export type PaymentsStackParamList = {
  PaymentList: undefined;
  PaymentDetail: { item: PaymentItem };
  MGIMock: { item: PaymentItem };
  ReceiptUpload: { item: PaymentItem };
};

const Stack = createStackNavigator<PaymentsStackParamList>();

export const PaymentsStackNavigator: React.FC = () => {
  const { user } = useCurrentUser();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PaymentList">
        {({ navigation }) => (
          <PaymentListScreen
            onPaymentPress={(item) => navigation.navigate('PaymentDetail', { item })}
            onPayWithMGI={
              user?.role === 'tenant'
                ? (item) => navigation.navigate('MGIMock', { item })
                : undefined
            }
            onUploadReceipt={
              user?.role === 'tenant'
                ? (item) => navigation.navigate('ReceiptUpload', { item })
                : undefined
            }
            onConfirmPayment={
              user?.role === 'landlord' || user?.role === 'manager'
                ? async (item) => {
                    await FirestoreService.updatePayment(item.landlordId, item.payment.id, {
                      status: 'paid',
                      datePaid: new Date(),
                      confirmedBy: user.role,
                    });
                  }
                : undefined
            }
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="PaymentDetail">
        {({ navigation, route }) => (
          <PaymentDetailScreen
            item={route.params.item}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="MGIMock">
        {({ navigation, route }) => (
          <MGIMockScreen
            item={route.params.item}
            onSuccess={() => navigation.popToTop()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="ReceiptUpload">
        {({ navigation, route }) => (
          <ReceiptUploadScreen
            item={route.params.item}
            onDone={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};
