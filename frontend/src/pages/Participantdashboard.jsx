import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';

const Participantdashboard = () => {

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Upcoming'); 
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {

    const fetchDashboard = async () => {

      try {

        const token = localStorage.getItem('token');
        const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/participant/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setRegistrations(res.data);
        setLoading(false);
      } 
      
      catch (err) {
        console.error("Failed to load dashboard", err);
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const generateGoogleCalendarLink = (event) => {

        if (!event) return '#';

        const title = encodeURIComponent(event.name || 'My Event');
        const details = encodeURIComponent(event.description || 'Event Registration');
        const location = encodeURIComponent(event.location || 'TBA');

        const startDate = new Date(event.date);
        
        startDate.setUTCHours(10, 0, 0, 0); 
        
        const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

        const formatGCalDate = (date) => {
            return date.toISOString().replace(/-|:|\.\d\d\d/g, "");
        };

        const startStr = formatGCalDate(startDate);
        const endStr = formatGCalDate(endDate);

        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startStr}/${endStr}&details=${details}&location=${location}`;
    };

  const filteredRegistrations = registrations.filter(reg => {

    if (activeTab === 'Upcoming') return reg.status === 'Registered';
    if (activeTab === 'Normal') return reg.type === 'Normal';
    if (activeTab === 'Merchandise') return reg.type === 'Merchandise';
    if (activeTab === 'Completed') return reg.status === 'Completed';
    if (activeTab === 'Cancelled/Rejected') return reg.status === 'Cancelled' || reg.status === 'Rejected';

    return true;
  });

  const tabs = ['Upcoming', 'Normal', 'Merchandise', 'Completed', 'Cancelled/Rejected'];

  return (

    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">My Events Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your tickets, merchandise, and participation history.</p>
        </div>

        <div className="flex overflow-x-auto gap-2 mb-6 border-b border-gray-200 pb-2">

          {tabs.map(tab => (

            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-bold text-sm rounded-t-lg transition whitespace-nowrap ${
                activeTab === tab 
                  ? 'bg-blue-600 text-white border-b-4 border-blue-800' 
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center p-10 font-bold text-gray-500">Loading your tickets...</div>
        ) : filteredRegistrations.length === 0 ? (

          <div className="bg-white p-10 rounded-xl text-center shadow-sm border border-gray-200">
            <span className="text-4xl block mb-3"></span>
            <p className="text-xl font-bold text-gray-700">No records found in this category.</p>

            {activeTab === 'Upcoming' && (

              <Link to="/participant/browse" className="text-blue-600 font-bold mt-4 inline-block hover:underline">
                Browse Events to Register &rarr;
              </Link>
            )}

          </div>
        ) : (

          <div className="grid gap-4">
            {filteredRegistrations.map(reg => (

              <div key={reg._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition">
                
                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold uppercase">{reg.type}</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${

                      reg.status === 'Registered' ? 'bg-green-100 text-green-800' :
                      reg.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                    }`}>

                      {reg.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-gray-900">{reg.event?.name || 'Event Deleted'}</h3>
                  <p className="text-sm text-gray-500 font-medium mt-1">

                    By {reg.event?.organizer?.firstname || 'Unknown'} | {new Date(reg.event?.date).toLocaleDateString()}
                  </p>
                  {reg.team && <p className="text-sm font-bold text-purple-600 mt-1">Team: {reg.team}</p>}
                  
                  {reg.event && (

                    <a 
                        href={generateGoogleCalendarLink(reg.event)} 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-blue-100 transition mt-3"
                    >
                         Add to Calendar
                    </a>
                  )}
                </div>

                <div className="bg-gray-50 p-4 rounded-lg border border-dashed border-gray-300 text-center min-w-[200px]">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Ticket ID</p>
                  <button 
                    onClick={() => setSelectedTicket(reg)}
                    className="text-lg font-black text-blue-600 hover:text-blue-800 hover:underline transition font-mono"
                  >
                    {reg.ticketId}
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {selectedTicket && (

        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-fade-in-up">
            
            <button onClick={() => setSelectedTicket(null)} className="absolute top-4 right-4 text-white hover:text-gray-200 text-2xl font-bold z-10">&times;</button>
            
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 text-center text-white">
              
              <span className="bg-white text-blue-800 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-sm">
                {selectedTicket.type === 'Merchandise' ? 'Merch Pass' : 'Entry Ticket'}
              </span>

              <h2 className="text-2xl font-black mt-4 mb-1">{selectedTicket.event?.name}</h2>
              <p className="text-blue-100 font-medium text-sm">{new Date(selectedTicket.event?.date).toLocaleDateString()}</p>
            </div>

            <div className="p-8 text-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-50 to-white">
              
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 inline-block mb-4">
      
                <QRCodeSVG 
                  value={JSON.stringify({ eventId: selectedTicket.event?._id, ticketId: selectedTicket.ticketId })} 
                  size={160} 
                  level="H" 
                  includeMargin={true}
                />
              </div>

              <div className="border-t border-dashed border-gray-300 pt-4 mt-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Ticket ID</p>
                <p className="text-xl font-mono font-black text-gray-800">{selectedTicket.ticketId}</p>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Participantdashboard;