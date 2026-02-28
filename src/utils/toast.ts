import Toast from 'react-native-toast-message';

type ToastKind = 'success' | 'error' | 'info';

const show = (type: ToastKind, title: string, message?: string) => {
  Toast.show({
    type,
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 2500,
    autoHide: true,
  });
};

export const appToast = {
  success: (title: string, message?: string) => show('success', title, message),
  error: (title: string, message?: string) => show('error', title, message),
  info: (title: string, message?: string) => show('info', title, message),
};
