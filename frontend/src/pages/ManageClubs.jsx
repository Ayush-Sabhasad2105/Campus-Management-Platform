import { useState, useEffect } from 'react';
import axios from 'axios';

const Manageclubs = () => {

  const [organizers, setOrganizers] = useState([]);
  const [formData, setFormData] = useState({ firstname: '', email: '' });
  const [newCredentials, setNewCredentials] = useState(null);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {

    fetchOrganizers();
  }, []);

  const fetchOrganizers = async () => {

    try {

      const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/admin/users', config);
      setOrganizers(res.data);
    }

    catch (err) {
      console.error("Failed to fetch organizers");
    }

  };

  const handleAddOrganizer = async (e) => {

    e.preventDefault();
    setError('');
    setNewCredentials(null);

    try {

      const res = await axios.post('https://felicity-backend-j14j.onrender.com/api/admin/add-organizer', formData, config);
      setNewCredentials(res.data.credentials);
      setFormData({ firstname: '', email: '' });
      fetchOrganizers();
    }

    catch (err) {
      setError(err.response?.data?.message || 'Failed to add organizer');
    }

  };

  const handleDelete = async (id) => {

    if (window.confirm("Are you sure you want to permanently delete this club?")) {

      try {

        await axios.delete(`https://felicity-backend-j14j.onrender.com/api/admin/user/${id}`, config);
        fetchOrganizers();
      }

      catch (err) {
        alert("Failed to delete.");
      }

    }
  };

  const handleToggleDisable = async (id) => {

    try {

      await axios.put(`https://felicity-backend-j14j.onrender.com/api/admin/user/${id}/toggle-disable`, {}, config);
      fetchOrganizers();
    }

    catch (err) {
      alert("Failed to toggle status.");
    }
  };

  return (

    <div className="min-h-[calc(100vh-80px)] bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Command Center</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        <div className="bg-white p-6 rounded-lg shadow-md h-fit">
          <h2 className="text-xl font-bold text-blue-600 mb-4">Add New Club</h2>

          {error && <p className="bg-red-100 text-red-600 p-2 rounded mb-4 text-sm">{error}</p>}

          {newCredentials && (

            <div className="bg-green-100 border-l-4 border-green-500 text-green-800 p-4 mb-4 rounded shadow-sm">
              <p className="font-bold"> Club Created!</p>
              <p className="text-sm mt-2">Share these login details securely:</p>
              <p className="font-mono mt-1 text-black bg-white p-1 rounded">Email: {newCredentials.email}</p>
              <p className="font-mono mt-1 text-black bg-white p-1 rounded">Password: {newCredentials.password}</p>
            </div>

          )}

          <form onSubmit={handleAddOrganizer} className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-1">Club Name</label>
              <input
                type="text"
                placeholder="e.g., Coding Club"
                value={formData.firstname}
                onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                className="w-full p-2 border rounded" required
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-1">Contact Email</label>
              <input
                type="email"
                placeholder="coding@felicity.iiit.ac.in"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full p-2 border rounded" required
              />
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition">
              Provision Account
            </button>

          </form>
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Manage Active Clubs</h2>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border rounded">
              <thead className="bg-gray-100">
                <tr>

                  <th className="py-3 px-4 text-left font-semibold text-gray-600">Club Name</th>
                  <th className="py-3 px-4 text-left font-semibold text-gray-600">Email</th>
                  <th className="py-3 px-4 text-center font-semibold text-gray-600">Action</th>

                </tr>
              </thead>

              <tbody>
                {organizers.length === 0 ? (

                  <tr><td colSpan="3" className="py-4 text-center text-gray-500">No clubs registered yet.</td></tr>
                ) : (

                  organizers.map(org => (

                    <tr key={org._id} className="border-t hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{org.firstname}</td>
                      <td className="py-3 px-4 text-gray-600">{org.email}</td>
                      <td className="py-3 px-4 text-center space-x-4">

                        <button onClick={() => handleToggleDisable(org._id)} className={`${org.isArchived ? 'text-green-600' : 'text-yellow-500'} font-bold hover:underline transition`}>
                          {org.isArchived ? 'Enable' : 'Disable'}
                        </button>

                        <button onClick={() => handleDelete(org._id)} className="text-red-500 font-bold hover:text-red-700 transition">
                          Remove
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

export default Manageclubs;