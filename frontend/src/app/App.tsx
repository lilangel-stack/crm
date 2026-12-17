import { ToastProvider } from '../components/feedback/ToastProvider';
import { AppRouter } from '../routes/AppRouter';
import { AuthProvider } from './providers/AuthProvider';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ToastProvider>
  );
}
