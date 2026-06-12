import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { username } = useParams();
  const { user } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get(`/users/${username}`);
        setProfile(res.data);
      } catch (err) {
        setError('User not found!');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [username]);

  const handleSave = async (postId) => {
    try {
      await api.post(`/saved/${postId}`);
      alert('Post saved!');
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong!');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h2>{profile.user.username}'s Profile</h2>
      <p>Joined: {new Date(profile.user.created_at).toLocaleDateString()}</p>

      <h3>Posts</h3>
      {profile.posts.length === 0 ? (
        <p>No public posts yet!</p>
      ) : (
        profile.posts.map((post) => (
          <div key={post.id}>
            <Link to={`/posts/${post.id}`}>
              <h3>{post.title}</h3>
            </Link>
            <p>{post.content.substring(0, 100)}...</p>
            <p>{new Date(post.created_at).toLocaleDateString()}</p>
            {user.id !== post.user_id && (
              <button onClick={() => handleSave(post.id)}>Save</button>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default UserProfile;