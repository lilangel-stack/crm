import { ToastProvider } from '../components/feedback/ToastProvider';
import { AppRouter } from '../routes/AppRouter';

export function App() {
  return (
    <ToastProvider>
      <AppRouter />
    </ToastProvider>
  );
}
