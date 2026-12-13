import { useAuth } from '../contexts/auth/authContexts';

export function Dashboard() {
  const { logout } = useAuth();

  return (
    <main>
      <h1>Dashboard</h1>
      <button onClick={logout}>Sair</button>
    </main>
  );
}
