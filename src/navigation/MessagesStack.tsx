import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ThreadListScreen } from '../screens/messages/ThreadListScreen';
import { ChatScreen } from '../screens/messages/ChatScreen';

export type MessagesStackParamList = {
  ThreadList: undefined;
  Chat: { threadId: string; otherParticipantId: string; landlordId: string };
};

const Stack = createStackNavigator<MessagesStackParamList>();

export const MessagesStackNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ThreadList">
        {({ navigation }) => (
          <ThreadListScreen
            onThreadPress={(threadId, otherId, landlordId) =>
              navigation.navigate('Chat', { threadId, otherParticipantId: otherId, landlordId })
            }
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Chat">
        {({ navigation, route }) => (
          <ChatScreen
            threadId={route.params.threadId}
            otherParticipantId={route.params.otherParticipantId}
            landlordId={route.params.landlordId}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};
