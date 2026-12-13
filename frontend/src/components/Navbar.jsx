
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `transition ${isActive ? 'text-amber-400' : 'text-gray-300 hover:text-amber-400'}`;

  return (
    <nav className="bg-[#111420] border-b border-white/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-amber-400">
          Tixly<span className="text-white">.</span>
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">
          <NavLink to="/" className={linkClass}>
            Events
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/my-bookings" className={linkClass}>
                My Bookings
              </NavLink>

              {user?.role === 'ADMIN' && (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              )}

              <span className="text-gray-400 hidden sm:inline">
                {user?.name}
              </span>

              <button
                onClick={handleLogout}
                className="bg-amber-400 text-black px-4 py-2 rounded-lg hover:bg-amber-300"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-amber-400 text-black px-4 py-2 rounded-lg hover:bg-amber-300"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
