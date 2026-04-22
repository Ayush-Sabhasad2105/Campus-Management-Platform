import { useState, useEffect } from 'react';
import axios from 'axios';

const Profile = () => {
    
  const [profile, setProfile] = useState({
    firstname: '',
    email: '',
    category: '',
    description: '',
    contactEmail: '',
    contactNumber: '',
    discordWebhook: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const fetchProfile = async () => {

      try {

        const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/profile', config);
        setProfile({

          firstname: res.data.firstname || '',
          email: res.data.email || '', 
          category: res.data.category || '',
          description: res.data.description || '',
          contactEmail: res.data.contactEmail || '',
          contactNumber: res.data.contactNumber || '',
          discordWebhook: res.data.discordWebhook || ''
        });
        setLoading(false);
      } 
      
      catch (err) {
        setMessage({ type: 'error', text: 'Failed to load profile data.' });
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {

    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      const res = await axios.put('https://felicity-backend-j14j.onrender.com/api/profile', profile, config);
      setMessage({ type: 'success', text: res.data.message });
      
      const userStr = localStorage.getItem('user');
      if (userStr) {

        const user = JSON.parse(userStr);
        user.firstname = profile.firstname;
        localStorage.setItem('user', JSON.stringify(user));
      }

    } 
    
    catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Loading Profile...</div>;

  return (

    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        
        <div className="bg-gray-800 px-6 py-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-white">Organizer Profile & Settings</h2>
          <p className="text-gray-400 text-sm mt-1">Manage your public club details and integrations.</p>
        </div>

        <div className="p-6 sm:p-8">
          
          {message.text && (
            <div className={`mb-6 p-4 rounded text-sm font-bold ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <label className="block text-sm font-bold text-gray-700">Club / Organizer Name</label>
                <input type="text" name="firstname" value={profile.firstname} onChange={handleChange} required className="mt-1 w-full p-2 border rounded bg-white shadow-sm" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700">Login Email <span className="text-red-500 font-normal">(Non-Editable)</span></label>
                <input type="email" value={profile.email} disabled className="mt-1 w-full p-2 border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed shadow-inner" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700">Club Category</label>
                <select name="category" value={profile.category} onChange={handleChange} className="mt-1 w-full p-2 border rounded bg-white shadow-sm">
                  <option value="">Select Category...</option>
                  <option value="Technical">Technical</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Sports">Sports</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700">Public Contact Number</label>
                <input type="text" name="contactNumber" value={profile.contactNumber} onChange={handleChange} placeholder="+91 9876543210" className="mt-1 w-full p-2 border rounded bg-white shadow-sm" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700">Public Contact Email (Optional)</label>
                <input type="email" name="contactEmail" value={profile.contactEmail} onChange={handleChange} placeholder="support@yourclub.com" className="mt-1 w-full p-2 border rounded bg-white shadow-sm" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700">Club Description</label>
                <textarea name="description" value={profile.description} onChange={handleChange} rows="3" placeholder="Tell students about your club..." className="mt-1 w-full p-2 border rounded bg-white shadow-sm"></textarea>
              </div>

              <div className="md:col-span-2 mt-4 p-5 bg-indigo-50 border border-indigo-100 rounded-lg">
                <h3 className="text-indigo-800 font-bold mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"/></svg>
                  Discord Webhook URL
                </h3>
                <p className="text-indigo-600 text-xs mb-3">Auto-post your events to a Discord channel when you click "Publish". Paste your server's webhook URL below.</p>
                <input type="url" name="discordWebhook" value={profile.discordWebhook} onChange={handleChange} placeholder="https://discord.com/api/webhooks/..." className="w-full p-2 border border-indigo-200 rounded bg-white shadow-sm" />
              </div>

            </div>

            <div className="pt-6 border-t">
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded hover:bg-blue-700 transition shadow-md">
                Save Profile Settings
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;