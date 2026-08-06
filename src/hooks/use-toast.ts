import * as React from 'react';

type ToastProps = {
  id: string;
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive';
};

let toastListeners: Array<(toasts: ToastProps[]) => void> = [];
let toasts: ToastProps[] = [];

function notify() {
  toastListeners.forEach((l) => l([...toasts]));
}

export function useToast() {
  const [state, setState] = React.useState<ToastProps[]>(toasts);

  React.useEffect(() => {
    toastListeners.push(setState);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== setState);
    };
  }, []);

  return {
    toasts: state,
    toast: ({ title, description, variant }: Omit<ToastProps, 'id'>) => {
      const id = Math.random().toString(36).substring(2, 9);
      toasts = [...toasts, { id, title, description, variant }];
      notify();
      setTimeout(() => {
        toasts = toasts.filter((t) => t.id !== id);
        notify();
      }, 4000);
    },
    dismiss: (id: string) => {
      toasts = toasts.filter((t) => t.id !== id);
      notify();
    },
  };
}
