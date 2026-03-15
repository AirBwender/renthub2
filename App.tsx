import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { setApi } from './src/api/instance';
import { createFirebaseApiAdapter } from './src/api/adapters/FirebaseApiAdapter';
import { createPrismaApiAdapter } from './src/api/adapters/PrismaApiAdapter';
import { BACKEND } from './src/config/backend';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { AuthProvider } from './src/state/AuthContext';
import { ManagerLandlordProvider } from './src/state/ManagerLandlordContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { NotificationService } from './src/services/NotificationService';
import { ErrorBoundary } from './src/components/ErrorBoundary';

// Backend-agnostic API: switch to Prisma by setting BACKEND to 'prisma' in config/backend.ts
setApi(BACKEND === 'prisma' ? createPrismaApiAdapter() : createFirebaseApiAdapter());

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
