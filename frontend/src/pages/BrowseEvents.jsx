import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const BrowseEvents = () => {

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterEligibility, setFilterEligibility] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFollowedOnly, setShowFollowedOnly] = useState(false);

  useEffect(() => {

    const fetchEvents = async () => {

      try {

        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [eventsRes, profileRes] = await Promise.all([

          axios.get('https://felicity-backend-j14j.onrender.com/api/participant/events', config),
          axios.get('https://felicity-backend-j14j.onrender.com/api/profile', config).catch(() => ({ data: { followedclubs: [] } })) 
        ]);

        setEvents(eventsRes.data);
        setUserProfile(profileRes.data);
        setLoading(false);
      } 
      
      catch (err) {

        console.error("Failed to fetch events", err);
        setLoading(false);
      }
    };

    fetchEvents();

  }, []);

  const trendingEvents = [...events]
    .sort((a, b) => (b.registrationCount || 0) - (a.registrationCount || 0))
    .slice(0, 5);

  const filteredEvents = events.filter(event => {

    const searchMatch = event.name?.toLowerCase().includes(searchTerm.toLowerCase()) || event.organizer?.firstname?.toLowerCase().includes(searchTerm.toLowerCase());
      
    const typeMatch = filterType === 'All' || (event.type && event.type.toLowerCase() === filterType.toLowerCase());
    
    let eligibilityMatch = false;
    if (filterEligibility === 'All') {

      eligibilityMatch = true;
    } 
    
    else if (filterEligibility === 'Open-to-All') {
      eligibilityMatch = event.eligibility && event.eligibility.toLowerCase().includes('open');

    } 
    
    else if (filterEligibility === 'IIIT Only') {
      eligibilityMatch = event.eligibility && event.eligibility.toLowerCase().includes('iiit');
    }

    const eventDate = new Date(event.date);
    const isAfterStart = startDate ? eventDate >= new Date(startDate) : true;
    const isBeforeEnd = endDate ? eventDate <= new Date(endDate) : true;

    const followedClubs = userProfile?.followedclubs || [];
    const isFollowed = showFollowedOnly ? followedClubs.includes(event.organizer?._id) : true;

    return searchMatch && typeMatch && eligibilityMatch && isAfterStart && isBeforeEnd && isFollowed;

  });

  return (

    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">Browse Events</h1>
          <p className="text-gray-600 mt-1">Discover and register for the best events on campus.</p>
        </div>

        {!loading && trendingEvents.length > 0 && (

          <div className="mb-10">
            <h2 className="text-xl font-bold text-red-600 flex items-center gap-2 mb-4">
               Trending Now (Top 5)
            </h2>

            <div className="flex overflow-x-auto gap-4 pb-4 snap-x">
              {trendingEvents.map(event => (
                <Link key={`trend-${event._id}`} to={`/participant/event/${event._id}`} className="min-w-[280px] bg-gradient-to-br from-red-500 to-orange-500 rounded-xl p-5 text-white shadow-md hover:shadow-lg transition snap-start flex-shrink-0">
                  <div className="text-xs font-bold uppercase tracking-wider mb-2 opacity-80">{event.type}</div>
                  <h3 className="text-lg font-black truncate">{event.name}</h3>
                  <p className="text-sm font-medium mt-1 opacity-90">{event.registrationCount || 0} Registrations</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 mb-8 space-y-4">
          
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              type="text" 
              placeholder=" Search events or organizers..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-grow p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="p-3 border rounded-lg bg-gray-50 outline-none">
              <option value="All">All Types</option>
              <option value="Normal">Normal</option>
              <option value="Merchandise">Merchandise</option>
            </select>

            <select value={filterEligibility} onChange={(e) => setFilterEligibility(e.target.value)} className="p-3 border rounded-lg bg-gray-50 outline-none">
              <option value="All">All Eligibility</option>
              <option value="IIIT Only">IIIT Only</option>
              <option value="Open-to-All">Open to All</option>
            </select>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-t pt-4">

            <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
              <span className="text-sm font-bold text-gray-500 uppercase">Date Range:</span>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="p-2 border rounded bg-gray-50 text-sm w-full md:w-auto" />
              <span className="text-gray-400">to</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="p-2 border rounded bg-gray-50 text-sm w-full md:w-auto" />
            </div>
            
            <label className="flex items-center gap-2 cursor-pointer bg-blue-50 px-4 py-2 rounded-lg border border-blue-100 w-full md:w-auto justify-center">
              <input 
                type="checkbox" 
                checked={showFollowedOnly} 
                onChange={(e) => setShowFollowedOnly(e.target.checked)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm font-bold text-blue-800">Only Followed Clubs</span>
            </label>
          </div>

        </div>

        {loading ? (
          <div className="text-center p-10 text-gray-500 font-bold text-xl">Loading events...</div>
        ) : filteredEvents.length === 0 ? (

          <div className="text-center p-16 bg-white rounded-xl shadow-sm border border-dashed border-gray-300 text-gray-500">
            <span className="text-4xl block mb-4"></span>
            <p className="text-xl font-bold">No events found matching your criteria.</p>
          </div>
        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => (

              <div key={event._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition flex flex-col border border-gray-100">
                <div className="p-6 flex-grow">

                  <div className="flex justify-between items-start mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold uppercase rounded-full">{event.type}</span>
                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">{event.eligibility}</span>
                  </div>

                  <h3 className="text-2xl font-black text-gray-900 mb-1">{event.name}</h3>
                  <p className="text-sm text-gray-500 font-bold mb-4">By {event.organizer?.firstname || 'Unknown Organizer'}</p>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

                  <div className="text-sm font-medium text-gray-700 space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p> {new Date(event.date).toLocaleDateString()}</p>
                    <p> {event.price === 0 ? 'Free Entry' : `₹${event.price}`}</p>
                  </div>
                </div>

                <div className="p-4 border-t bg-gray-50">
                  <Link to={`/participant/event/${event._id}`} className="block w-full text-center bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-sm">
                    View Details & Register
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

export default BrowseEvents;