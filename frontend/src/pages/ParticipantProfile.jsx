import { useState, useEffect } from 'react';
import axios from 'axios';

const Profile = () => {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    firstname: '', lastname: '', contactnumber: '', college: '', interests: ''
  });
  
  const [passData, setPassData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  
  const [message, setMessage] = useState({ type: '', text: '' });
  const [passMessage, setPassMessage] = useState({ type: '', text: '' });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/participant/profile', config);
        setUser(res.data);

        setFormData({

          firstname: res.data.firstname || '',
          lastname: res.data.lastname || '',
          contactnumber: res.data.contactnumber || '',
          college: res.data.college || '',
          interests: res.data.interests ? res.data.interests.join(', ') : ''
        });

        setLoading(false);
      } 
      
      catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileUpdate = async (e) => {

    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      await axios.put('https://felicity-backend-j14j.onrender.com/api/participant/profile', formData, config);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } 
    
    catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    }
  };

  const handlePasswordChange = async (e) => {

    e.preventDefault();
    setPassMessage({ type: '', text: '' });

    if (passData.newPassword !== passData.confirmPassword) {
      return setPassMessage({ type: 'error', text: 'New passwords do not match.' });
    }

    try {

      await axios.put('https://felicity-backend-j14j.onrender.com/api/participant/profile/password', passData, config);
      setPassMessage({ type: 'success', text: 'Password changed successfully!' });
      setPassData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } 
    
    catch (err) {
      setPassMessage({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' });
    }
  };

  if (loading) return <div className="p-10 text-center font-bold text-gray-500">Loading Profile...</div>;

  return (

    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="mb-4">
          <h1 className="text-3xl font-black text-gray-900">My Profile</h1>
          <p className="text-gray-600">Manage your personal information and security.</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">Account Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-bold text-gray-500 uppercase mb-1">Email Address</label>
              <input type="email" disabled value={user.email} className="w-full p-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-500 uppercase mb-1">Participant Type</label>
              <input 
                type="text" 
                disabled 
                value={user.email?.includes('iiit') ? 'IIIT' : (user.participantType || 'Non-IIIT')} 
                className="w-full p-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed uppercase font-bold" 
              />
            </div>
          </div>

        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">

          <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">Personal Details</h2>
          {message.text && (
            <div className={`mb-4 p-3 rounded font-bold ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">First Name</label>
                <input type="text" value={formData.firstname} onChange={e => setFormData({...formData, firstname: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Last Name</label>
                <input type="text" value={formData.lastname} onChange={e => setFormData({...formData, lastname: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Contact Number</label>
                <input type="text" value={formData.contactnumber} onChange={e => setFormData({...formData, contactnumber: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">College/Organization</label>
                <input type="text" value={formData.college} onChange={e => setFormData({...formData, college: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Interests (Comma separated)</label>
              <input type="text" placeholder="e.g. Coding, Robotics, Music" value={formData.interests} onChange={e => setFormData({...formData, interests: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            <button type="submit" className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition">
              Save Changes
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200">
          <h2 className="text-xl font-bold text-red-600 border-b border-red-100 pb-2 mb-4">Security Settings</h2>

          {passMessage.text && (
            <div className={`mb-4 p-3 rounded font-bold ${passMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {passMessage.text}
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Current Password</label>
              <input type="password" value={passData.oldPassword} onChange={e => setPassData({...passData, oldPassword: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-300 outline-none" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">New Password</label>
                <input type="password" value={passData.newPassword} onChange={e => setPassData({...passData, newPassword: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-300 outline-none" required minLength="6" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Confirm New Password</label>
                <input type="password" value={passData.confirmPassword} onChange={e => setPassData({...passData, confirmPassword: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-300 outline-none" required minLength="6" />
              </div>
            </div>

            <button type="submit" className="bg-red-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-600 transition">
              Update Password
            </button>

          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;