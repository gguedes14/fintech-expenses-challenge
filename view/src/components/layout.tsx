import { useQueryClient } from '@tanstack/react-query';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/auth/authContexts';
import '../styles/layout.css';

export function Layout() {
  const { logout } = useAuth();
  const queryClient = useQueryClient();

  function handleLogout() {
    logout();
    queryClient.clear();
  }

  return (
    <>
      <header className="header">
        <span className="header-brand">Fintech</span>

        <nav className="header-nav">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/transactions">Transações</NavLink>
          <NavLink to="/categories">Categorias</NavLink>
        </nav>

        <button onClick={handleLogout}>Sair</button>
      </header>

      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
