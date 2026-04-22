import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const EventDetails = () => {

  const { id } = useParams();
  const [eventData, setEventData] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {

    const fetchData = async () => {

      try {

        const [eventRes, partRes] = await Promise.all([
          axios.get(`https://felicity-backend-j14j.onrender.com/api/events/${id}`, config),
          axios.get(`https://felicity-backend-j14j.onrender.com/api/events/${id}/participants`, config)
        ]);

        setEventData(eventRes.data);
        setParticipants(partRes.data);
        setLoading(false);
      }

      catch (err) {
        const errorMsg = err.response?.data?.message || err.message || "Failed to load details";
        console.error("Error:", errorMsg, err);
        setError(errorMsg);
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <div className="p-10 text-center text-xl text-gray-500">Loading Dashboard...</div>;
  if (error) return <div className="p-10 text-center text-xl text-red-500">Error: {error}</div>;
  if (!eventData) return <div className="p-10 text-center text-xl text-red-500">Event not found.</div>;

  const handleExportCSV = () => {

    const headers = ["Name,Email,Registration Date,Payment Status,Attendance"];

    const rows = participants.map(p =>
      `${p.name},${p.email},${new Date(p.createdAt).toLocaleDateString()},${p.paymentStatus || 'N/A'},${p.attendance ? 'Present' : 'Absent'}`
    );

    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");

    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${eventData.name.replace(/\s+/g, '_')}_Participants.csv`);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  };

  const filteredParticipants = participants.filter(p => {

    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'All' || (filterStatus === 'Paid' && p.paymentStatus === 'Paid') || (filterStatus === 'Pending' && p.paymentStatus === 'Pending');
    return matchesSearch && matchesFilter;
  });

  return (

    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center">

          <div>
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-3xl font-black text-gray-900">{eventData.name}</h1>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold uppercase rounded-full">{eventData.status}</span>
              <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold uppercase rounded-full">{eventData.type}</span>
            </div>

            <p className="text-gray-500">{eventData.description}</p>
          </div>

          <div className="mt-4 md:mt-0">

            <Link to={`/organizer/edit-event/${eventData._id}`} className="bg-gray-800 text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-900 transition">
              Edit Event Settings
            </Link>

            <Link to={`/organizer/scan/${eventData._id}`} className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-purple-700 transition ml-3">
              Launch QR Scanner
            </Link>

            <Link to={`/organizer/events/${eventData._id}/merch`} className="bg-yellow-500 text-yellow-900 px-6 py-2 rounded-lg font-bold hover:bg-yellow-400 transition ml-3">
              Review Payments
            </Link>

          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Event Overview</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between"><span className="text-gray-500">Eligibility:</span> <span className="font-bold text-gray-800">{eventData.eligibility}</span></li>
              <li className="flex justify-between"><span className="text-gray-500">Pricing:</span> <span className="font-bold text-gray-800">{eventData.price === 0 ? 'Free' : `₹${eventData.price}`}</span></li>
              <li className="flex justify-between"><span className="text-gray-500">Start Date:</span> <span className="font-bold text-gray-800">{new Date(eventData.date).toLocaleDateString()}</span></li>
              <li className="flex justify-between"><span className="text-gray-500">Deadline:</span> <span className="font-bold text-gray-800">{new Date(eventData.registrationdeadline).toLocaleDateString()}</span></li>
              <li className="flex justify-between"><span className="text-gray-500">Capacity:</span> <span className="font-bold text-gray-800">{eventData.limit ? `${eventData.registrationCount || 0} / ${eventData.limit}` : 'Unlimited'}</span></li>
            </ul>
          </div>

          <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center">
              <span className="text-gray-500 text-xs font-bold uppercase mb-1">Registrations</span>
              <span className="text-3xl font-black text-blue-600">{participants.length}</span>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center">
              <span className="text-gray-500 text-xs font-bold uppercase mb-1">Revenue</span>
              <span className="text-3xl font-black text-green-600">₹{participants.length * (eventData.price || 0)}</span>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center">
              <span className="text-gray-500 text-xs font-bold uppercase mb-1">Attendance</span>
              <span className="text-3xl font-black text-purple-600">{participants.filter(p => p.attendance).length}</span>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center">
              <span className="text-gray-500 text-xs font-bold uppercase mb-1">Team Completion</span>
              <span className="text-3xl font-black text-orange-600">N/A</span>
            </div>

          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b pb-4 gap-4">
            <h2 className="text-xl font-bold text-gray-800">Participants List</h2>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <input
                type="text"
                placeholder="Search name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="p-2 border rounded-lg text-sm w-full md:w-64"
              />

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="p-2 border rounded-lg text-sm"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>

              <button onClick={handleExportCSV} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-700 transition flex-shrink-0">
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Reg Date</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Attendance</th>
                </tr>
              </thead>
              <tbody>

                {filteredParticipants.length === 0 ? (

                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-500 italic">
                      No participants found. Once users register, they will appear here.
                    </td>
                  </tr>
                ) : (

                  filteredParticipants.map((p, idx) => (

                    <tr key={idx} className="border-b hover:bg-gray-50 text-sm">
                      <td className="p-3 font-medium text-gray-900">{p.name}</td>
                      <td className="p-3 text-gray-600">{p.email}</td>
                      <td className="p-3 text-gray-600">{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td className="p-3">

                        <span className={`px-2 py-1 rounded text-xs font-bold ${p.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {p.paymentStatus || 'Pending'}
                        </span>

                      </td>
                      <td className="p-3">

                        <button className={`text-xs font-bold px-2 py-1 rounded ${p.attendance ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-600'}`}>
                          {p.attendance ? 'Present' : 'Mark Present'}
                        </button>

                      </td>
                    </tr>
                  ))

                )}

              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EventDetails;