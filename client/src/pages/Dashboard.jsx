import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [myPosts, setMyPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, savedRes] = await Promise.all([
          api.get('/posts/my-posts'),
          api.get('/saved/my-saved')
        ]);
        setMyPosts(postsRes.data);
        setSavedPosts(savedRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${postId}`);
      setMyPosts(myPosts.filter(post => post.id !== postId));
    } catch (err) {
      alert('Something went wrong!');
    }
  };

  const handleUnsave = async (postId) => {
    try {
      await api.delete(`/saved/${postId}`);
      setSavedPosts(savedPosts.filter(post => post.id !== postId));
    } catch (err) {
      alert('Something went wrong!');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Welcome, {user.username}!</h2>

      {/* Tabs */}
      <button onClick={() => setActiveTab('posts')}>
        My Posts ({myPosts.length})
      </button>
      <button onClick={() => setActiveTab('saved')}>
        Saved ({savedPosts.length})
      </button>

      {/* My Posts Tab */}
      {activeTab === 'posts' && (
        <div>
          <Link to="/create">+ Create New Post</Link>
          {myPosts.length === 0 ? (
            <p>No posts yet! Create one!</p>
          ) : (
            myPosts.map((post) => (
              <div key={post.id}>
                <Link to={`/posts/${post.id}`}>
                  <h3>{post.title}</h3>
                </Link>
                <p>{post.is_public ? '🌐 Public' : '🔒 Private'}</p>
                <p>{post.content.substring(0, 100)}...</p>
                <Link to={`/edit/${post.id}`}>
                  <button>Edit</button>
                </Link>
                <button onClick={() => handleDelete(post.id)}>Delete</button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Saved Tab */}
      {activeTab === 'saved' && (
        <div>
          {savedPosts.length === 0 ? (
            <p>Nothing saved yet!</p>
          ) : (
            savedPosts.map((post) => (
              <div key={post.id}>
                <Link to={`/posts/${post.id}`}>
                  <h3>{post.title}</h3>
                </Link>
                <p>By: {post.username}</p>
                <p>{post.content.substring(0, 100)}...</p>
                <button onClick={() => handleUnsave(post.id)}>Unsave</button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;