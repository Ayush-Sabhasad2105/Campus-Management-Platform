import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const OngoingEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOngoingEvents();
  }, []);

  const fetchOngoingEvents = async () => {
    
    try {

      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/events/my-events', config);
      
      const activeEvents = res.data.filter(event => event.status === 'Ongoing');
      setEvents(activeEvents);
      
      setLoading(false);
    } 
    
    catch (err) {
      console.error("Failed to fetch ongoing events", err);
      setLoading(false);
    }
  };

  return (

    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex items-center space-x-3 mb-8">

          <div className="relative flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-5 w-5 bg-green-500"></span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900">Live & Ongoing Events</h1>
        </div>
        
        <p className="text-gray-600 mb-8">
          These events are currently active. Access their dashboards to manage live participant attendance and on-the-spot tracking.
        </p>

        {loading ? (

          <p className="text-gray-500 text-lg">Scanning for live events...</p>
        ) : events.length === 0 ? (

          <div className="bg-white p-10 rounded-xl shadow-sm text-center border border-dashed border-gray-300">
            <span className="text-4xl block mb-4"></span>
            <p className="text-xl text-gray-500 mb-2">No events are currently marked as Ongoing.</p>
            <p className="text-sm text-gray-400">When the day of your event arrives, edit its status to "Ongoing" to pin it here.</p>
          </div>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {events.map(event => (
              <div key={event._id} className="bg-white rounded-xl shadow-md overflow-hidden border-t-4 border-green-500 flex flex-col">
                
                <div className="p-6 flex-grow">

                  <div className="flex justify-between items-start mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-green-100 text-green-800">
                       LIVE NOW
                    </span>

                    <span className="text-xs font-bold text-gray-400 uppercase bg-gray-100 px-2 py-1 rounded">
                      {event.type}
                    </span>

                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{event.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>
                  
                  <div className="text-sm text-gray-500 space-y-1 bg-gray-50 p-3 rounded border">
                    <p className="flex justify-between"><span>Venue:</span> <span className="font-bold text-gray-800">{event.location || 'TBA'}</span></p>
                    <p className="flex justify-between"><span>Registrations:</span> <span className="font-bold text-blue-600">{event.registrationCount || 0}</span></p>
                  </div>
                </div>
                
                <div className="bg-green-50 p-4 border-t border-green-100">
                  <Link to={`/organizer/event/${event._id}`} className="block w-full text-center bg-green-600 text-white font-bold py-3 rounded hover:bg-green-700 transition shadow-sm">
                    Mark Attendance &rarr;
                  </Link>
                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
};

export default OngoingEvents;