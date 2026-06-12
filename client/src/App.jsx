import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import PostDetail from './pages/PostDetail';
import UserProfile from './pages/UserProfile';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth(); // auth context se user info li - id + username + email
  
  return user ? children : <Navigate to="/login" />; //Agar user h to children dikha nhi to login page pe bhejde. jo bhi component protected route ke andar h -> vo children h
};

function App() {
  return (
    <>
      <Navbar />
      {/* 
      /login    → Login page (no auth)
      /register → Register page (no auth)
      /feed     → Public feed (auth!)
      /posts/:id → Single post (auth!)
      /create   → Create post (auth!)
      /edit/:id → Edit post (auth!)
      /profile/me → Dashboard (auth!)
      /profile/:username → Other's profile (auth!)
      / → redirect to /feed 
      */}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/feed" element={
          <ProtectedRoute><Home /></ProtectedRoute> //children
        } />
        <Route path="/posts/:id" element={
          <ProtectedRoute><PostDetail /></ProtectedRoute> //children
        } />
        <Route path="/create" element={
          <ProtectedRoute><CreatePost /></ProtectedRoute> //children
        } />
        <Route path="/edit/:id" element={
          <ProtectedRoute><EditPost /></ProtectedRoute> //children
        } /> 
        <Route path="/profile/me" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute> //children
        } />
        <Route path="/profile/:username" element={
          <ProtectedRoute><UserProfile /></ProtectedRoute>  //children
        } />

        <Route path="/" element={<Navigate to="/feed" />} /> 
      </Routes>
    </>
  );
}

export default App;