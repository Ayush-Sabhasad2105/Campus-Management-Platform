import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const ParticipantOrganizerDetail = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const fetchDetails = async () => {

      try {

        const res = await axios.get(`https://felicity-backend-j14j.onrender.com/api/participant/clubs/${id}`, config);
        setData(res.data);
        setLoading(false);
      } 
      
      catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    
    fetchDetails();
  }, [id]);

  if (loading) return <div className="p-10 text-center font-bold text-gray-500">Loading Organizer Profile...</div>;
  if (!data) return <div className="p-10 text-center font-bold text-red-500">Organizer not found.</div>;

  const { organizer, upcomingEvents, pastEvents } = data;

  const EventCard = ({ event }) => (

    <Link to={`/participant/event/${event._id}`} className="block bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition">
      
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-black text-lg text-gray-900">{event.name}</h4>
        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold uppercase">{event.type}</span>
      </div>

      <p className="text-sm text-gray-500 font-medium">{new Date(event.date).toLocaleDateString()}</p>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        <div className="bg-gray-900 p-8 rounded-2xl text-white shadow-xl relative">
          <Link to="/participant/clubs" className="text-gray-400 hover:text-white text-sm font-bold mb-4 inline-block">&larr; Back to Clubs</Link>
         
          <div className="flex justify-between items-start mt-2">
            <div>
              <h1 className="text-4xl font-black mb-2">{organizer.firstname}</h1>
              <span className="bg-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">{organizer.category}</span>
            </div>
           
            <a href={`mailto:${organizer.email}`} className="bg-white text-gray-900 px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-100 transition">
              Contact Email
            </a>
          </div>
          <p className="text-gray-300 mt-6 max-w-2xl">{organizer.description || 'No description provided.'}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div>
            <h2 className="text-2xl font-black text-gray-900 mb-4 border-b pb-2">Upcoming Events</h2>
            {upcomingEvents.length === 0 ? (
              <p className="text-gray-500 bg-gray-100 p-4 rounded-lg italic">No upcoming events right now.</p>
            ) : (

              <div className="space-y-4">
                {upcomingEvents.map(e => <EventCard key={e._id} event={e} />)}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-black text-gray-900 mb-4 border-b pb-2">Past Events</h2>
            {pastEvents.length === 0 ? (
              <p className="text-gray-500 bg-gray-100 p-4 rounded-lg italic">No past events found.</p>
            ) : (
              <div className="space-y-4 opacity-75">
                {pastEvents.map(e => <EventCard key={e._id} event={e} />)}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ParticipantOrganizerDetail;