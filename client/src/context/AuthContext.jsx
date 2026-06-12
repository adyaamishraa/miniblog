import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); //logged in user ka data store hoga. Noone has done it yet at first so null.
  const [loading, setLoading] = useState(true); //page load hone pe check kar raha hai ki user logged in hai ya nahi.

  useEffect(() => {
    const checkAuth = async () => {
      try {

        const res = await api.get('/users/me'); //ye getMyProfile route hai backend me jo logged in user ka data dega. 
                                                //fetch ke jagah axios use kar rahe hai isiliye api.get() likha hai.
        setUser(res.data.user); // jab backend login ke baad response bhejta hai (user data), use setUser me daal diya hai. -- id, username, email.
      
      } catch (err) {

        setUser(null);
      
      } finally {
        
        setLoading(false);
      
      }
    };
    checkAuth();
  }, []);

  const login = (userData) => {
    setUser(userData);
  };

/*
1. User → email, password form mein bhara
↓
2. Frontend → api.post('/auth/login') → backend ko bheja
↓
3. Backend → bcrypt se password check kiya 
↓
4. Backend → JWT token banaya { id: 1, username: 'adya' }
↓
5. Backend → res.cookie('token', jwtToken, { httpOnly: true })
   → cookie response ke saath browser ko bheji! 
↓
6. Browser → "cookie mili! store kar leti hoon!" 
   → browser ke cookie storage mein save ho gayi!
↓
7. Frontend → login(res.data.user) → AuthContext mein user set kiya
   → UI update ho gaya 


Ab koi bhi request karo

8. Frontend → api.get('/posts')
↓
9. Browser → "iss site ki cookie mere paas hai!"
   → withCredentials: true ki wajah se
   → cookie automatically request ke saath bheji! 
↓
10. Backend → req.cookies.token se cookie li
↓
11. Middleware → jwt.verify() → token valid! 
    → req.user = { id: 1, username: 'adya' }
↓
12. Controller → req.user.id use karke data laya
↓
13. Frontend → data mil gaya → UI mein dikha diya! 
*/

  const logout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
    } catch (err) {
      console.error(err);
    }
  };

  //Context ek storage box hai
  //AuthContext name ka storage box jisme maine user, loading, login, logout store kiya h.
  //├── user    → logged in user ka data
  //├── loading → check ho raha hai ya nahi
  //├── login   → login function
  //└── logout  → logout function
  //value me jo daalo → poore app mein kahi se bhi access kar sakte h!

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {!loading && children}
      {/* loading = false hai to children dikhao (poora app!) */}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

//Shortcut hai useContext(AuthContext) ko useAuth() likhne ka!
//const { user, login, logout } = useAuth();
// useContext(AuthContext) likhne ki zaroorat nahi! 😄