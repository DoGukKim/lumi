import { Alert } from 'react-native';

interface ConfirmDeleteOptions {
  title: string;
  message: string;
  onConfirm: () => void;
}

export function confirmDelete({ title, message, onConfirm }: ConfirmDeleteOptions): void {
  Alert.alert(title, message, [
    { text: '취소', style: 'cancel' },
    { text: '삭제', style: 'destructive', onPress: onConfirm },
  ]);
}
