import * as Sentry from '@sentry/react-native';
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { semantics } from '../../config';
import { Logger } from '../../lib/logger';

interface FallbackRenderProps {
  resetErrorBoundary: () => void;
  error: Error | null;
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  fallbackRender?: (props: FallbackRenderProps) => ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    Logger.error('Uncaught error:', error, errorInfo);
    Sentry.captureException(error, {
      contexts: { react: { componentStack: errorInfo.componentStack } },
    });
  }

  public resetError() {
    this.props.onReset?.();
    this.setState({ hasError: false, error: null });
  }

  public render() {
    if (this.state.hasError) {
      const { fallback, fallbackRender } = this.props;
      if (fallbackRender) {
        return fallbackRender({
          resetErrorBoundary: () => this.resetError(),
          error: this.state.error,
        });
      }
      if (fallback) {
        return fallback;
      }

      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.state.error?.message}</Text>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: semantics.color.light.bg.surface,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    color: semantics.color.light.feedback.error,
    textAlign: 'center',
  },
});
