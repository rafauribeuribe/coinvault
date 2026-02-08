import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircleDollarSign, LayoutGrid, PlusCircle, BarChart3, LogOut, User } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-gold-100 text-gold-800'
        : 'text-vault-600 hover:text-vault-900 hover:bg-vault-100'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-vault-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5">
            <CircleDollarSign className="w-8 h-8 text-gold-600" />
            <span className="font-display font-bold text-xl text-vault-900">CoinVault</span>
          </NavLink>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              <LayoutGrid className="w-4 h-4" />
              Colección
            </NavLink>
            <NavLink to="/add" className={navLinkClass}>
              <PlusCircle className="w-4 h-4" />
              Agregar
            </NavLink>
            <NavLink to="/stats" className={navLinkClass}>
              <BarChart3 className="w-4 h-4" />
              Estadísticas
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1.5 text-sm text-vault-500">
              <User className="w-4 h-4" />
              {user?.username}
            </span>
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-vault-500 hover:text-red-600 transition-colors">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-vault-200 z-50">
        <div className="flex items-center justify-around py-2">
          <NavLink to="/" end className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium ${isActive ? 'text-gold-700' : 'text-vault-400'}`
          }>
            <LayoutGrid className="w-5 h-5" />
            Colección
          </NavLink>
          <NavLink to="/add" className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium ${isActive ? 'text-gold-700' : 'text-vault-400'}`
          }>
            <PlusCircle className="w-5 h-5" />
            Agregar
          </NavLink>
          <NavLink to="/stats" className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium ${isActive ? 'text-gold-700' : 'text-vault-400'}`
          }>
            <BarChart3 className="w-5 h-5" />
            Stats
          </NavLink>
        </div>
      </nav>

      {/* Bottom nav spacer for mobile */}
      <div className="md:hidden h-16" />
    </div>
  );
}
