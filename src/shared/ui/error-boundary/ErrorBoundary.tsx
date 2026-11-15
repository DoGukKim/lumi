import * as Sentry from '@sentry/react-native';
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics, useSemanticColor } from '../../config';
import { Logger } from '../../lib/logger';
import { AppText } from '../app-text/AppText';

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

      return <DefaultErrorFallback message={this.state.error?.message} />;
    }

    return this.props.children;
  }
}

function DefaultErrorFallback({ message }: { message?: string }) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.surface }]}>
      <AppText typography="title3">Something went wrong</AppText>
      <AppText typography="body1" style={[styles.message, { color: colors.feedback.error }]}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing.sm,
    padding: semantics.spacing.lg,
  },
  message: {
    textAlign: 'center',
  },
});
