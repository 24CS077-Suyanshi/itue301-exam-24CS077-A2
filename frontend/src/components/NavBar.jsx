import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="brand">
          SwiftParcel
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}
          {token && (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-badge">
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
