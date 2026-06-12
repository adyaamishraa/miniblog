import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  }); //state me store kiya h initially khali hai!

  const [error, setError] = useState(null); //backend se agar err aaya to yaha store karenge.

  const [loading, setLoading] = useState(false); //jab form submit hoga to loading true kar denge.

  const { login } = useAuth();// store se login func liya hai kyuki register hone ke baad user ko login karna padega.
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  //kuch bhi input me change hoga to ye func chalega. purana kuch bhi likha hoga vo spread operator se copy hoga & jaha change hua hai usko update kar denge.

  const handleSubmit = async (e) => {
    e.preventDefault(); // usage ye hai ki - jab form submit hota hai to page reload nahi hota
    setLoading(true); // true kardi hai kyuki form submit ho raha h.
    setError(null); // agar phle se koi error hai to usko hata dega kyuki abhi nayi request ja rahi h.

    try {

      const res = await api.post('/auth/register', formData);
      login(res.data.user); // jo data backend ne bheja hai use humne authContext ke login func me set kardiya hai taki user login karle
      navigate('/feed');

    } catch (err) {

      setError(err.response?.data?.message || 'Something went wrong!'); //nullish coalescing use kiya hai taki agar err nhi h to crash na ho.

    } finally {

      setLoading(false);

    }

  };

  return (
    <div>
      <h2>Register</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button> 
        {/* loading hoga to button disable ho jayega */}

      </form>

      <p>Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
};

export default Register;

// User form fill karta hai
// ↓
// handleChange → formData update hota rehta hai
// ↓
// Submit kiya → handleSubmit chala
// ↓
// loading = true → button disable
// ↓
// API call → backend register kiya
// ↓
// login(user) → AuthContext update
// ↓
// navigate('/feed') → feed pe gaye! 