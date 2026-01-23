---
name: mobile-security
description: Expert in secure mobile coding practices specializing in input validation, WebView security, biometric authentication, and mobile-specific security patterns. Use when implementing mobile security features or conducting mobile security reviews.
---

# Mobile Security

Master secure mobile development practices across iOS, Android, and cross-platform frameworks to build security-first mobile applications.

## When to Use This Skill

- Implementing secure mobile authentication and authorization
- Configuring WebView security with HTTPS enforcement
- Setting up secure data storage and encryption
- Implementing biometric authentication (Touch ID, Face ID)
- Preventing mobile-specific vulnerabilities
- Securing API communication with certificate pinning
- Implementing privacy compliance (GDPR, CCPA)

## Core Security Areas

### Mobile Data Storage Security

- **Secure local storage**: SQLite encryption, Core Data protection, Realm security
- **Keychain and Keystore**: Secure credential storage, biometric integration
- **File system security**: Secure file operations, directory permissions
- **Cache security**: Secure caching strategies, sensitive data exclusion
- **Backup security**: Backup exclusion for sensitive files, encrypted backups
- **Memory protection**: Memory dump prevention, secure memory allocation

### WebView Security Implementation

```typescript
// React Native WebView Security
import { WebView } from 'react-native-webview';

const SecureWebView = () => {
  const allowedDomains = ['https://trusted-domain.com'];

  const onShouldStartLoadWithRequest = (request) => {
    const url = request.url;

    // HTTPS enforcement
    if (!url.startsWith('https://')) {
      console.warn('Blocked non-HTTPS URL:', url);
      return false;
    }

    // Domain allowlisting
    const isAllowed = allowedDomains.some(domain =>
      url.startsWith(domain)
    );

    if (!isAllowed) {
      console.warn('Blocked unauthorized domain:', url);
      return false;
    }

    return true;
  };

  return (
    <WebView
      source={{ uri: 'https://trusted-domain.com' }}
      onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
      javaScriptEnabled={false}  // Disable by default
      domStorageEnabled={false}
      thirdPartyCookiesEnabled={false}
      sharedCookiesEnabled={false}
      geolocationEnabled={false}
      allowFileAccess={false}
      allowUniversalAccessFromFileURLs={false}
      mixedContentMode="never"
      onError={(syntheticEvent) => {
        const { nativeEvent } = syntheticEvent;
        console.error('WebView error:', nativeEvent);
      }}
    />
  );
};
```

### HTTPS and Network Security

```typescript
// Certificate Pinning with React Native
import { Platform } from 'react-native';

const API_CONFIG = {
  baseURL: 'https://api.example.com',

  // Certificate pinning configuration
  pinning: {
    enabled: true,
    // SHA-256 hashes of server certificates
    hashes: [
      'sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
      'sha256/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=',
    ],
  },

  // Network security
  timeout: 30000,
  validateStatus: (status) => status >= 200 && status < 300,
};

// Axios with certificate pinning
import axios from 'axios';
import RNPinning from 'react-native-pinning';

const createSecureClient = async () => {
  const client = axios.create({
    baseURL: API_CONFIG.baseURL,
    timeout: API_CONFIG.timeout,
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

  // Add certificate pinning interceptor
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    client.interceptors.request.use(async (config) => {
      try {
        await RNPinning.fetch(config.url, {
          method: config.method,
          headers: config.headers,
          body: config.data,
          sslPinning: {
            certs: API_CONFIG.pinning.hashes,
          },
        });
      } catch (error) {
        throw new Error('Certificate pinning validation failed');
      }
      return config;
    });
  }

  return client;
};
```

### Biometric Authentication

```typescript
// React Native Biometrics
import ReactNativeBiometrics from 'react-native-biometrics';

const BiometricAuth = {
  async checkAvailability() {
    const rnBiometrics = new ReactNativeBiometrics();
    const { available, biometryType } = await rnBiometrics.isSensorAvailable();

    return {
      available,
      type: biometryType, // 'TouchID', 'FaceID', 'Biometrics'
    };
  },

  async authenticate(reason: string) {
    const rnBiometrics = new ReactNativeBiometrics();

    try {
      const { success } = await rnBiometrics.simplePrompt({
        promptMessage: reason,
        cancelButtonText: 'Cancel',
      });

      return success;
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      return false;
    }
  },

  async createKeys() {
    const rnBiometrics = new ReactNativeBiometrics();

    const { publicKey } = await rnBiometrics.createKeys();
    // Store publicKey on server for verification
    return publicKey;
  },

  async createSignature(payload: string) {
    const rnBiometrics = new ReactNativeBiometrics();

    const { success, signature } = await rnBiometrics.createSignature({
      promptMessage: 'Sign with biometrics',
      payload,
    });

    if (success) {
      return signature;
    }

    throw new Error('Signature creation failed');
  },
};
```

### Secure Data Storage

```typescript
// React Native Keychain
import * as Keychain from 'react-native-keychain';

const SecureStorage = {
  async saveCredentials(username: string, password: string) {
    try {
      await Keychain.setGenericPassword(username, password, {
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE,
        biometryType: Keychain.BIOMETRY_TYPE.FACE_ID,
      });
    } catch (error) {
      console.error('Failed to save credentials:', error);
      throw error;
    }
  },

  async getCredentials() {
    try {
      const credentials = await Keychain.getGenericPassword({
        authenticationPrompt: {
          title: 'Authentication Required',
          subtitle: 'Access your credentials',
        },
      });

      if (credentials) {
        return {
          username: credentials.username,
          password: credentials.password,
        };
      }

      return null;
    } catch (error) {
      console.error('Failed to retrieve credentials:', error);
      return null;
    }
  },

  async removeCredentials() {
    try {
      await Keychain.resetGenericPassword();
    } catch (error) {
      console.error('Failed to remove credentials:', error);
    }
  },
};

// Encrypted storage for general data
import EncryptedStorage from 'react-native-encrypted-storage';

const SecureDataStorage = {
  async setItem(key: string, value: any) {
    try {
      await EncryptedStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save data:', error);
    }
  },

  async getItem(key: string) {
    try {
      const data = await EncryptedStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to retrieve data:', error);
      return null;
    }
  },

  async removeItem(key: string) {
    try {
      await EncryptedStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove data:', error);
    }
  },

  async clear() {
    try {
      await EncryptedStorage.clear();
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  },
};
```

### Root/Jailbreak Detection

```typescript
// React Native Jailbreak Detection
import JailMonkey from 'jail-monkey';

const DeviceSecurity = {
  checkDeviceSecurity() {
    const isJailBroken = JailMonkey.isJailBroken();
    const canMockLocation = JailMonkey.canMockLocation();
    const isOnExternalStorage = JailMonkey.isOnExternalStorage();
    const isDebuggedMode = JailMonkey.isDebuggedMode();

    return {
      isCompromised: isJailBroken || canMockLocation || isDebuggedMode,
      details: {
        isJailBroken,
        canMockLocation,
        isOnExternalStorage,
        isDebuggedMode,
      },
    };
  },

  enforceSecurityPolicy() {
    const { isCompromised, details } = this.checkDeviceSecurity();

    if (isCompromised) {
      // Log security event
      console.warn('Device security compromised:', details);

      // Options:
      // 1. Block app entirely
      // 2. Limit functionality
      // 3. Show warning
      // 4. Enhanced monitoring

      return {
        allowed: false,
        reason: 'Device security requirements not met',
        details,
      };
    }

    return { allowed: true };
  },
};
```

## Security Best Practices

### Input Validation

```typescript
// Mobile input validation
const InputValidator = {
  sanitizeInput(input: string): string {
    // Remove potentially dangerous characters
    return input
      .replace(/[<>]/g, '') // Remove HTML tags
      .replace(/javascript:/gi, '') // Remove javascript protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  },

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  validateURL(url: string): boolean {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  },

  validatePhoneNumber(phone: string): boolean {
    // International phone number validation
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phone.replace(/[\s\-()]/g, ''));
  },
};
```

### Secure API Communication

```typescript
// API security headers
const secureHeaders = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

// Request signing
import CryptoJS from 'crypto-js';

const signRequest = (payload: any, secret: string) => {
  const timestamp = Date.now();
  const message = JSON.stringify(payload) + timestamp;
  const signature = CryptoJS.HmacSHA256(message, secret).toString();

  return {
    timestamp,
    signature,
  };
};
```

## Common Mobile Vulnerabilities

### Prevent Data Leakage

```typescript
// Prevent screenshot and screen recording
import { Platform } from 'react-native';

if (Platform.OS === 'android') {
  // Android: Set FLAG_SECURE
  const { setSecureFlag } = require('react-native-secure-view');
  setSecureFlag(true);
}

if (Platform.OS === 'ios') {
  // iOS: Blur sensitive content when app backgrounds
  import { AppState } from 'react-native';

  AppState.addEventListener('change', (nextState) => {
    if (nextState === 'background' || nextState === 'inactive') {
      // Show blur overlay or placeholder
    }
  });
}
```

### Secure Logging

```typescript
// Production-safe logging
const Logger = {
  log(message: string, data?: any) {
    if (__DEV__) {
      console.log(message, data);
    } else {
      // Send to secure logging service
      this.sendToAnalytics(message, this.sanitize(data));
    }
  },

  sanitize(data: any) {
    // Remove sensitive fields
    const sensitive = ['password', 'token', 'apiKey', 'secret'];

    if (typeof data === 'object') {
      const cleaned = { ...data };
      sensitive.forEach((key) => {
        if (key in cleaned) {
          cleaned[key] = '[REDACTED]';
        }
      });
      return cleaned;
    }

    return data;
  },

  error(message: string, error: Error) {
    // Log errors without sensitive data
    this.log(message, {
      name: error.name,
      message: error.message,
      stack: __DEV__ ? error.stack : undefined,
    });
  },
};
```

## Resources

- [OWASP Mobile Security](https://mobile-security.gitbook.io/mobile-security-testing-guide/)
- [React Native Security Best Practices](https://reactnative.dev/docs/security)
- [iOS Security Guide](https://support.apple.com/guide/security/)
- [Android Security Best Practices](https://developer.android.com/topic/security/best-practices)
