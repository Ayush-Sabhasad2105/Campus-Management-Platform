import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const PasswordResets = () => {

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {

        try {

            const res = await axios.get('https://felicity-backend-j14j.onrender.com/api/admin/password-resets', {
                headers: { 
                  
                    Authorization: `Bearer ${token}`,
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            });
            setRequests(res.data);
            setLoading(false);
        } 
        
        catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleProcessRequest = async (id, status) => {

        const comment = window.prompt(`Enter an admin comment for this ${status} (Optional):`, "");
        if (comment === null) return; 

        try {

            const res = await axios.put(`https://felicity-backend-j14j.onrender.com/api/admin/password-resets/${id}`, 
                { status, adminComment: comment },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            alert(`Request ${status}! ${res.data.generatedPassword ? `New Password is: ${res.data.generatedPassword}` : ''}`);
            fetchRequests(); 
        } 
        
        catch (err) {
            alert(err.response?.data?.message || "Failed to process request.");
        }
    };

    if (loading) return <div className="p-10 text-center font-bold text-gray-500">Loading requests...</div>;

    return (

        <div className="min-h-screen bg-gray-50 p-6 md:p-10">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-end mb-8">

                    <div>
                        <Link to="/admin/dashboard" className="text-gray-500 hover:text-blue-600 font-bold text-sm mb-2 block">&larr; Back to Admin Dashboard</Link>
                        <h1 className="text-3xl font-black text-gray-900">Password Reset Requests</h1>
                        <p className="text-gray-600">Approve requests and generate new passwords for Organizers.</p>
                    </div>

                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-900 text-white">
                                <tr>
                                    <th className="p-4 font-bold text-sm uppercase tracking-wider">Date</th>
                                    <th className="p-4 font-bold text-sm uppercase tracking-wider">Details</th>
                                    <th className="p-4 font-bold text-sm uppercase tracking-wider">Reason</th>
                                    <th className="p-4 font-bold text-sm uppercase tracking-wider">Status & Comment</th>
                                    <th className="p-4 font-bold text-sm uppercase tracking-wider">Actions / Password</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {requests.length === 0 ? (
                                    <tr><td colSpan="5" className="p-8 text-center text-gray-500 font-bold">No reset requests found.</td></tr>
                                ) : (
                                    requests.map(req => (
                                        <tr key={req._id} className="hover:bg-gray-50 transition">
                                            <td className="p-4 text-sm font-medium text-gray-500 whitespace-nowrap">
                                                {new Date(req.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="p-4">
                                                <p className="font-black text-gray-900">{req.clubName}</p>
                                                <p className="text-sm text-gray-500">{req.email}</p>
                                            </td>
                                            <td className="p-4 text-sm text-gray-700 max-w-xs truncate" title={req.reason}>
                                                {req.reason}
                                            </td>
                                            <td className="p-4">
                                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 ${
                                                    req.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                                    req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {req.status}
                                                </span>
                                                {req.adminComment && <p className="text-xs text-gray-500 italic">" {req.adminComment} "</p>}
                                            </td>
                                            <td className="p-4">
                                                {req.status === 'Pending' ? (
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleProcessRequest(req._id, 'Approved')} className="bg-green-600 text-white px-3 py-1.5 rounded font-bold text-xs hover:bg-green-700 transition">Approve</button>
                                                        <button onClick={() => handleProcessRequest(req._id, 'Rejected')} className="bg-red-100 text-red-600 px-3 py-1.5 rounded font-bold text-xs hover:bg-red-200 transition">Reject</button>
                                                    </div>
                                                ) : req.status === 'Approved' ? (
                                                    <div>
                                                        <p className="text-xs text-gray-500 font-bold uppercase mb-1">Generated Password:</p>
                                                        <p className="font-mono font-black text-lg text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block">{req.generatedPassword}</p>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 font-bold text-sm">Resolved</span>
                                                )}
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

export default PasswordResets;