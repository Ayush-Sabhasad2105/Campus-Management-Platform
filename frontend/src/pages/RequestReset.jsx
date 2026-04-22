import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const RequestReset = () => {

    const [formData, setFormData] = useState({ email: '', clubName: '', reason: '' });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            
            const res = await axios.post('https://felicity-backend-j14j.onrender.com/api/auth/request-reset', formData);
            setMessage({ type: 'success', text: res.data.message });
            setFormData({ email: '', clubName: '', reason: '' });
        } 
        
        catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to submit request.' });
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-xl border border-gray-100">
                <h2 className="text-2xl font-black text-center text-gray-900 mb-2">Organizer Password Reset</h2>
                <p className="text-center text-gray-500 mb-6 text-sm">Submit a request to the Admin for a new password.</p>

                {message.text && (
                    <div className={`p-4 mb-4 rounded-lg font-bold text-sm ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Account Email</label>
                        <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="organizer@example.com" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Club / Organization Name</label>
                        <input type="text" required value={formData.clubName} onChange={(e) => setFormData({...formData, clubName: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. Coding Club" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Reason for Reset</label>
                        <textarea required value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24" placeholder="I forgot my password and need to manage my event..." />
                    </div>

                    <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
                        {loading ? 'Submitting...' : 'Submit Request to Admin'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link to="/login" className="text-blue-600 font-bold text-sm hover:underline">&larr; Back to Login</Link>
                </div>
            </div>
        </div>
    );
};

export default RequestReset;