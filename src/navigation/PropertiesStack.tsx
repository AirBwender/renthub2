import React, { useMemo } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useCurrentUser } from '../state/AuthContext';
import { useManagerLandlord } from '../state/ManagerLandlordContext';
import { PropertyListScreen } from '../screens/properties/PropertyListScreen';
import { AddPropertyScreen } from '../screens/properties/AddPropertyScreen';
import { PropertyDetailScreen } from '../screens/properties/PropertyDetailScreen';
import { AddTenantScreen } from '../screens/properties/AddTenantScreen';
import { TenantDetailScreen } from '../screens/properties/TenantDetailScreen';
import { AssignManagerScreen } from '../screens/properties/AssignManagerScreen';
import { TenantRentalScreen } from '../screens/properties/TenantRentalScreen';
import { buildThreadId } from '../services/MessagingService';
import type { Property, Tenant } from '../types/models';

export type PropertiesStackParamList = {
  PropertyList: undefined;
  TenantRental: undefined;
  AddProperty: undefined;
  PropertyDetail: { property: Property };
  AddTenant: { property: Property };
  TenantDetail: { tenant: Tenant; landlordId: string };
  AssignManager: { landlordId: string };
};

const Stack = createStackNavigator<PropertiesStackParamList>();

export const PropertiesStackNavigator: React.FC = () => {
  const { user } = useCurrentUser();
  const { selectedLandlordId } = useManagerLandlord();

  const landlordId = useMemo(() => {
    if (!user) return null;
    if (user.role === 'landlord') return user.id;
    if (user.role === 'manager') return selectedLandlordId;
    return null;
  }, [user, selectedLandlordId]);

  const isTenant = user?.role === 'tenant';

  if (isTenant) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="TenantRental" component={TenantRentalScreen} />
      </Stack.Navigator>
    );
  }

  if (!landlordId) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="PropertyList">
          {() => (
            <PropertyListScreen
              landlordId=""
              onPropertyPress={() => {}}
              onAddProperty={() => {}}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PropertyList">
        {({ navigation }) => (
          <PropertyListScreen
            landlordId={landlordId}
            onPropertyPress={(property) =>
              navigation.navigate('PropertyDetail', { property })
            }
            onAddProperty={() => navigation.navigate('AddProperty')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="TenantRental" component={TenantRentalScreen} />
      <Stack.Screen name="AddProperty">
        {({ navigation }) => (
          <AddPropertyScreen
            landlordId={landlordId}
            onSaved={() => navigation.goBack()}
            onCancel={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="PropertyDetail">
        {({ navigation, route }) => (
          <PropertyDetailScreen
            landlordId={landlordId}
            property={route.params.property}
            onAddTenant={() =>
              navigation.navigate('AddTenant', { property: route.params.property })
            }
            onTenantPress={(tenant) =>
              navigation.navigate('TenantDetail', { tenant, landlordId })
            }
            onBack={() => navigation.goBack()}
            onAssignManager={
              user?.role === 'landlord'
                ? () => navigation.navigate('AssignManager', { landlordId })
                : undefined
            }
            onMessageTenant={(tenant) => {
              const threadId = buildThreadId(route.params.property.id, landlordId, tenant.id);
              (navigation.getParent() as any)?.navigate('Messages', {
                screen: 'Chat',
                params: { threadId, otherParticipantId: tenant.id, landlordId },
              });
            }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="AddTenant">
        {({ navigation, route }) => (
          <AddTenantScreen
            landlordId={landlordId}
            property={route.params.property}
            onSaved={() => navigation.goBack()}
            onCancel={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="TenantDetail">
        {({ navigation, route }) => (
          <TenantDetailScreen
            tenant={route.params.tenant}
            landlordId={route.params.landlordId}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="AssignManager">
        {({ navigation, route }) => (
          <AssignManagerScreen
            landlordId={route.params.landlordId}
            onDone={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};
