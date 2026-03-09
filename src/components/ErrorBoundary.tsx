import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { appStyles } from './AppStyles';

type Props = {
  children: ReactNode;
  fallback?: ReactNode;
};

type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (__DEV__) {
      console.error('ErrorBoundary caught:', error, errorInfo);
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <View style={[appStyles.screen, appStyles.screenContent, { justifyContent: 'center' }]}>
          <Text style={[appStyles.sectionTitle, { color: '#222' }]}>Something went wrong</Text>
          <Text style={[appStyles.cardSubtext, { color: '#6B6B6B', marginBottom: 24 }]}>
            We hit an error. Try restarting the app.
          </Text>
          <TouchableOpacity
            style={appStyles.primaryButton}
            onPress={() => this.setState({ hasError: false })}
          >
            <Text style={appStyles.primaryButtonText}>Try again</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}
