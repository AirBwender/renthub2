import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { AuthProvider } from './src/state/AuthContext';
import { ManagerLandlordProvider } from './src/state/ManagerLandlordContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { NotificationService } from './src/services/NotificationService';
import { ErrorBoundary } from './src/components/ErrorBoundary';

const App: React.FC = () => {
  useEffect(() => {
    NotificationService.requestPermissions();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ManagerLandlordProvider>
            <RootNavigator />
          </ManagerLandlordProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
