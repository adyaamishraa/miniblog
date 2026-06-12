import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [posts, setPosts] = useState([]); // sare public posts yaha store hone h.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth(); // ye logged in user ka data hai, isse hume pata chalega ki kaunse post ko save button dikhana hai.

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await api.get('/posts'); //getAllPublicPosts route h ye.
        setPosts(res.data);
      } catch (err) {
        setError('Failed to load posts!');
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleSave = async (postId) => {
    try {
      await api.post(`/saved/${postId}`); //savePost route h ye.
      alert('Post saved!');
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong!');
    }
  };

  if (loading) return <div>Loading...</div>; //true hoga to phle ye show hoga. jab posts aayenge public post to loading false hoga.
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h2>Public Feed</h2>
      {posts.length === 0 ? (
        <p>No public posts yet!</p>
      ) : (
        posts.map((post) => (
          <div key={post.id}>
            <Link to={`/posts/${post.id}`}>
              <h3>{post.title}</h3>
            </Link>
            <p>{post.content.substring(0, 100)}...</p>
            <p>By: {post.username}</p>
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

export default Home;