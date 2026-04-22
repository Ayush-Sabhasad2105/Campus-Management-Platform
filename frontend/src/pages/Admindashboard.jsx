import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Admindashboard = () => {
  const [stats, setStats] = useState({ total: 0, active: 0, disabled: 0 });

  useEffect(() => {

    const fetchStats = async () => {

      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const organizers = res.data;
        setStats({

          total: organizers.length,
          active: organizers.filter(org => !org.isArchived).length,
          disabled: organizers.filter(org => org.isArchived).length
        });
      } 
      
      catch (err) {
        console.error("Failed to fetch admin stats");
      }
    };

    fetchStats();
  }, []);

  return (

    <div className="min-h-[calc(100vh-80px)] bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600 mb-8">Overview of system status and quick access controls.</p>
        

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-600">
            <h2 className="text-sm font-bold text-gray-500 uppercase">Total Registered Clubs</h2>
            <p className="text-4xl font-black text-gray-800 mt-2">{stats.total}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
            <h2 className="text-sm font-bold text-gray-500 uppercase">Active Accounts</h2>
            <p className="text-4xl font-black text-gray-800 mt-2">{stats.active}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">
            <h2 className="text-sm font-bold text-gray-500 uppercase">Disabled Accounts</h2>
            <p className="text-4xl font-black text-gray-800 mt-2">{stats.disabled}</p>
          </div>
          
        </div>


        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <Link to="/admin/manage-clubs" className="group bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-blue-600 group-hover:text-blue-700">Manage Clubs & Organizers</h3>
              <p className="text-gray-500 mt-2">Add new clubs, view existing accounts, or disable access.</p>
            </div>
            <span className="text-blue-600 text-3xl font-bold">&rarr;</span>
          </Link>

          <Link to="/admin/password-resets" className="group bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-red-500 group-hover:text-red-600">Password Reset Requests</h3>
              <p className="text-gray-500 mt-2">Review and approve pending password reset requests.</p>
            </div>
            <span className="text-red-500 text-3xl font-bold">&rarr;</span>
          </Link>

        </div>

      </div>
    </div>
  );
};

export default Admindashboard;