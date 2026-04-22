import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const ParticipantClubs = () => {
    
  const [clubs, setClubs] = useState([]);
  const [followed, setFollowed] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {

    const fetchClubs = async () => {

      try {

        const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/participant/clubs', config);
        setClubs(res.data.organizers);
        setFollowed(res.data.followed);
        setLoading(false);
      } 
      
      catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchClubs();
  }, []);

  const handleToggleFollow = async (id) => {

    try {
      const res = await axios.post(`https://felicity-backend-j14j.onrender.com/api/participant/clubs/${id}/follow`, {}, config);
      setFollowed(res.data.followedclubs);
    } 
    
    catch (err) {
      alert("Failed to update follow status.");
    }
  };

  if (loading) return <div className="p-10 text-center font-bold text-gray-500">Loading Clubs...</div>;

  return (

    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">Clubs & Organizers</h1>
          <p className="text-gray-600">Discover and follow campus clubs to stay updated on their events.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {clubs.map(club => {
            const isFollowing = followed.includes(club._id);

            return (
              <div key={club._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col justify-between">
               
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-black text-gray-900">{club.firstname || 'Unnamed Club'}</h3>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold uppercase">{club.category}</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-6 line-clamp-3">{club.description || 'No description provided.'}</p>
                </div>
                
                <div className="flex justify-between items-center mt-auto border-t pt-4">
                  <Link to={`/participant/clubs/${club._id}`} className="text-blue-600 font-bold hover:underline">
                    View Profile & Events &rarr;
                  </Link>
                  <button 
                    onClick={() => handleToggleFollow(club._id)}
                    className={`px-4 py-2 rounded-lg font-bold text-sm transition ${isFollowing ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                  >
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ParticipantClubs;