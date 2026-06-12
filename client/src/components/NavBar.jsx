import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth(); //user logged in hai ya nhi check karega (hai to info dikhayega warna null) aur logout karega.
  const navigate = useNavigate();

  //user -> ye data laya hai. sara username, email, id.

  const handleLogout = async () => {

    await logout(); // await ->  logout async hai
    navigate('/login');

  };



  return (
    <nav>
      <Link to="/feed">MiniBlog</Link> 
      {/* Logo/Brand name → click karo → /feed pe jao! */}
      {/* Link isiliye use karte hai anchor tag ke jagah - page reload nhi hota */}

      {user ? (
        <>
          <span>Hello, {user.username}!</span> 
          <Link to="/feed">Feed</Link>
          <Link to="/profile/me">My Profile</Link>
          <Link to="/create">Create Post</Link>
          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
};

export default Navbar;