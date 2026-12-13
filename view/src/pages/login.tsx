import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { getErrorMessage } from '../api/errors/errors';
import { useAuth } from '../contexts/auth/authContexts';

import '../styles/login.css';

export function Login() {
  const { isAuthenticated, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email: email.trim().toLowerCase(), password });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <form onSubmit={handleSubmit}>
        <h1>Login</h1>

        {error && <p className="form-error" role="alert">{error}</p>}

        <input
          type="email"
          placeholder="E-mail"
          aria-label="E-mail"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Senha"
          aria-label="Senha"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
