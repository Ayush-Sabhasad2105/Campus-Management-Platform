import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {

  const navigate = useNavigate();
  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : null;
  const role = user?.role;

  const handleLogout = () => {

    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');

  };

  return (

    <nav className="bg-blue-600 text-white p-4 shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold"> Felicity IIIT</Link>

        <div className="space-x-6 flex items-center">

          {!user && (

            <>
              <Link to="/login" className="hover:text-blue-200">Login</Link>
              <Link to="/register" className="bg-white text-blue-600 px-4 py-2 rounded font-bold">Register</Link>
            </>
          )}

          {role === 'participant' && (

            <>
              <Link to="/participant/dashboard">My Dashboard</Link>
              <Link to="/participant/browse">Browse Events</Link>
              <Link to ="/participant/profile">Profile</Link>
              <Link to="/participant/clubs" >Clubs</Link>
            </>
          )}

          {role === 'organizer' && (

            <>
              <Link to="/organizer/dashboard">Dashboard</Link>
              <Link to="/organizer/create-event">Create Event</Link>
              <Link to="/organizer/ongoing-events" className="hover:text-blue-200">Ongoing Events</Link>
              <Link to="/organizer/profile" className="hover:text-blue-200">Profile</Link>
            </>
          )}

          {role === 'admin' && (

            <>
              <Link to="/admin/dashboard">Dashboard</Link>
              <Link to="/admin/manage-clubs">Manage Clubs</Link>
              <Link to="/admin/password-resets" className="hover:text-blue-200">Password Resets</Link>
            </>
          )}

          {user && (

            <button onClick={handleLogout} className="bg-red-500 px-3 py-1 rounded hover:bg-red-600 ml-4">
              Logout
            </button>
          )}
          
        </div>
      </div>
    </nav>
  );
};

export default Navbar;