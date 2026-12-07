import { useEffect, useState } from 'react';
import { Login } from './pages/Login';
import { NotesApp } from './pages/NotesApp';
import { clearSession, getToken } from './lib/auth';

type AuthState = 'checking' | 'authenticated' | 'anonymous';

function App() {
  const [authState, setAuthState] = useState<AuthState>('checking');

  useEffect(() => {
    setAuthState(getToken() ? 'authenticated' : 'anonymous');
  }, []);

  function handleLogout() {
    clearSession();
    setAuthState('anonymous');
  }

  if (authState === 'checking') {
    return <div className="min-h-screen bg-canvas" />;
  }

  if (authState === 'anonymous') {
    return <Login onSuccess={() => setAuthState('authenticated')} />;
  }

  return <NotesApp onLogout={handleLogout} />;
}

export default App;
