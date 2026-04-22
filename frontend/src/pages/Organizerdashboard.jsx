import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Organizerdashboard = () => {

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyEvents();
    }, []);

    const fetchMyEvents = async () => {

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/events/my-events', config);
            setEvents(res.data);
            setLoading(false);
        }

        catch (err) {
            console.error("Failed to fetch events", err);
            setLoading(false);
        }
    };


    const totalRegistrations = events.reduce((sum, event) => sum + (event.registrationCount || 0), 0);
    const totalRevenue = events.reduce((sum, event) => sum + ((event.registrationCount || 0) * (event.price || 0)), 0);
    const completedEvents = events.filter(e => e.status === 'Completed').length;

    const getStatusColor = (status) => {

        switch (status?.toLowerCase()) {

            case 'draft': return 'bg-gray-200 text-gray-800';
            case 'published': return 'bg-blue-100 text-blue-800';
            case 'ongoing': return 'bg-yellow-100 text-yellow-800';
            case 'closed': return 'bg-red-100 text-red-800';
            case 'completed': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';

        }
    };

    return (

        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">

                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Organizer Dashboard</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">

                    <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                        <p className="text-sm font-bold text-gray-500 uppercase">Total Events</p>
                        <p className="text-3xl font-black text-gray-800">{events.length}</p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                        <p className="text-sm font-bold text-gray-500 uppercase">Total Registrations</p>
                        <p className="text-3xl font-black text-gray-800">{totalRegistrations}</p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">
                        <p className="text-sm font-bold text-gray-500 uppercase">Est. Revenue</p>
                        <p className="text-3xl font-black text-gray-800">₹{totalRevenue}</p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-purple-500">
                        <p className="text-sm font-bold text-gray-500 uppercase">Completed Events</p>
                        <p className="text-3xl font-black text-gray-800">{completedEvents}</p>
                    </div>

                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Events</h2>

                {loading ? (
                    <p className="text-gray-500 text-lg">Loading your events...</p>
                ) : events.length === 0 ? (

                    <div className="bg-white p-10 rounded-xl shadow-sm text-center border border-dashed border-gray-300">
                        <p className="text-xl text-gray-500 mb-4">You haven't created any events yet.</p>
                        <Link to="/organizer/create-event" className="text-blue-600 font-bold hover:underline">Start building your first event &rarr;</Link>
                    </div>
                ) : (

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {events.map(event => (
                            <div key={event._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition flex flex-col">
                                <div className="p-6 flex-grow">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(event.status)}`}>
                                            {event.status}
                                        </span>
                                        <span className="text-xs font-bold text-gray-400 uppercase bg-gray-100 px-2 py-1 rounded">
                                            {event.type}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{event.name}</h3>
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

                                    <div className="text-sm text-gray-500 space-y-1">
                                        <p> {new Date(event.date).toLocaleDateString()}</p>
                                        <p> Registrations: {event.registrationCount || 0} / {event.limit || '∞'}</p>
                                    </div>
                                </div>

                                <div className="bg-gray-50 p-4 border-t">
                                    <Link to={`/organizer/event/${event._id}`} className="block w-full text-center bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition">
                                        View Dashboard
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

export default Organizerdashboard;