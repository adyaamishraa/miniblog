import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

// username pe click karenge dusre user ke to uske profile pe le jayega -> waha se uske posts detail me dekh sakte h.

const PostDetail = () => {
  const [post, setPost] = useState(null); // jis post ka detail dekhna hai uska data yaha store hoga
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { id } = useParams();  // ye post ka id hai jo URL se aayega, ye hum backend ko bhejenge post ka data lene ke liye.
  const { user } = useAuth(); // again logged in user ka data h, to verify owner h ya nhi post ka.
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPost = async () => {
      try {

        const res = await api.get(`/posts/${id}`); // backend se post ka data le aayenge, ye id ke basis pe hoga, jo URL se aayega. 
        setPost(res.data); //getpostbyid se aayega data, usko state me set kar diya.

      } catch (err) {

        setError('Post not found!');

      } finally {

        setLoading(false);
      
      }
    };
    fetchPost();
    
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${id}`);
      navigate('/feed');
    } catch (err) {
      alert('Something went wrong!');
    }
  };

  const handleSave = async () => {
    try {
      await api.post(`/saved/${id}`);
      alert('Post saved!');
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong!');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (!post) return <div>Post not found!</div>;

  const isOwner = user.id === post.user_id;

  return (
    <div>
      <h2>{post.title}</h2>
      <p>By: <Link to={`/profile/${post.username}`}>{post.username}</Link></p>
      <p>{new Date(post.created_at).toLocaleDateString()}</p>
      <p>{post.is_public ? '🌐 Public' : '🔒 Private'}</p>
      <p>{post.content}</p>

      {isOwner ? (
        <>
          <Link to={`/edit/${post.id}`}>
            <button>Edit</button>
          </Link>
          <button onClick={handleDelete}>Delete</button>
        </>
      ) : (
        <button onClick={handleSave}>Save</button>
      )}

      <Link to="/feed">← Back to Feed</Link>
    </div>
  );
};

export default PostDetail;


