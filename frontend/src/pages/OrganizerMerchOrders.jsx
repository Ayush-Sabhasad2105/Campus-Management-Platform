import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const OrganizerMerchOrders = () => {
    
    const { id } = useParams();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchOrders();
    }, [id]);

    const fetchOrders = async () => {

        try {
            const res = await axios.get(`https://felicity-backend-j14j.onrender.com/api/events/${id}/merch-orders`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(res.data);
            setLoading(false);

        } 
        
        catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (regId, newStatus) => {

        if (!window.confirm(`Are you sure you want to mark this as ${newStatus}?`)) return;
        
        try {

            await axios.put(`https://felicity-backend-j14j.onrender.com/api/events/merch-orders/${regId}`, 
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            alert(`Order marked as ${newStatus}!`);
            fetchOrders(); 
        } 
        
        catch (err) {
            alert("Failed to update status.");
        }
    };

    if (loading) return <div className="p-10 text-center font-bold text-gray-500">Loading Orders...</div>;

    return (

        <div className="min-h-screen bg-gray-50 p-6 md:p-10">
            <div className="max-w-5xl mx-auto space-y-6">
                
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <Link to={`/organizer/events/${id}`} className="text-gray-500 hover:text-blue-600 font-bold text-sm mb-2 block">&larr; Back to Event</Link>
                        <h1 className="text-3xl font-black text-gray-900">Merchandise Orders</h1>
                        <p className="text-gray-600">Review payment screenshots and approve orders.</p>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="bg-white p-10 rounded-xl shadow-sm text-center text-gray-500 font-bold border border-gray-200">
                        No merchandise orders found for this event yet.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {orders.map(order => (
                            <div key={order._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                                <div className="h-48 bg-gray-100 border-b relative">
                                    {order.paymentproof ? (
                                        <a href={`https://felicity-backend-j14j.onrender.com/uploads/${order.paymentproof}`} target="_blank" rel="noreferrer">
                                            <img 
                                                src={`https://felicity-backend-j14j.onrender.com/uploads/${order.paymentproof}`} 
                                                alt="Payment Proof" 
                                                className="w-full h-full object-cover hover:opacity-80 transition cursor-pointer"
                                            />
                                        </a>
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-sm">No Image Uploaded</div>
                                    )}
                                    <span className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-black uppercase shadow-sm ${
                                        order.status === 'Approved' ? 'bg-green-500 text-white' : 
                                        order.status === 'Rejected' ? 'bg-red-500 text-white' : 
                                        'bg-yellow-400 text-yellow-900'
                                    }`}>
                                        {order.status}
                                    </span>
                                </div>
                                
                                <div className="p-5 flex-grow">
                                    <p className="font-black text-lg text-gray-900">{order.user?.firstname} {order.user?.lastname}</p>
                                    <p className="text-gray-500 text-sm mb-4">{order.user?.email}</p>
                                    <p className="text-xs text-gray-400 font-mono mb-4">ID: {order.ticketId}</p>

                                    {order.status === 'Pending' && (
                                        <div className="flex gap-2 mt-auto">
                                            <button 
                                                onClick={() => handleUpdateStatus(order._id, 'Approved')}
                                                className="flex-1 bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 transition"
                                            >
                                                Approve
                                            </button>
                                            <button 
                                                onClick={() => handleUpdateStatus(order._id, 'Rejected')}
                                                className="flex-1 bg-red-100 text-red-600 py-2 rounded font-bold hover:bg-red-200 transition"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrganizerMerchOrders;