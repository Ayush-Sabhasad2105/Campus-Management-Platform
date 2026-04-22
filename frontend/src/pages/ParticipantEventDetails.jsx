import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const ParticipantEventDetails = () => {

  const { id } = useParams();
  const navigate = useNavigate();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);

  const [message, setMessage] = useState({ type: '', text: '' });
  const [processing, setProcessing] = useState(false);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {

    const fetchEvent = async () => {

      try {

        const token = localStorage.getItem('token');
        const res = await axios.get(`https://felicity-backend-j14j.onrender.com/api/participant/events/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEventData(res.data);
        setLoading(false);
      } 
      
      catch (err) {
        console.error("Failed to load details", err);
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleRegister = async () => {

    setProcessing(true);
    setMessage({ type: '', text: '' });

    try {

      const res = await axios.post(`https://felicity-backend-j14j.onrender.com/api/participant/events/${id}/register`, {}, config);
      setMessage({ type: 'success', text: `Success! Ticket ID: ${res.data.ticketId}` });
      
      setEventData(prev => ({ ...prev, registrationCount: (prev.registrationCount || 0) + 1 }));
      
      setTimeout(() => navigate('/participant/dashboard'), 2000);
    } 
    
    catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Registration failed.' });
    }
    setProcessing(false);
  };

  const handleMerchPurchase = async () => {

    if (!file) return alert("Please select a payment screenshot first!");
    
    const formData = new FormData();
    formData.append('paymentProof', file);

    try {

        await axios.post(`https://felicity-backend-j14j.onrender.com/api/participant/merchandise/${id}/buy`, formData, {
          
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });

        alert("Payment proof submitted! Waiting for Organizer approval.");
        window.location.reload();
    } 
    
    catch (err) {
        alert(err.response?.data?.message || "Failed to submit payment");
    }
};

  if (loading) return <div className="p-10 text-center font-bold text-gray-500">Loading Details...</div>;
  if (!eventData) return <div className="p-10 text-center font-bold text-red-500">Event not found.</div>;

  const isDeadlinePassed = new Date() > new Date(eventData.registrationdeadline);
  const isFull = eventData.limit && eventData.registrationCount >= eventData.limit;
  const isMerch = eventData.type === 'Merchandise';

  let btnText = isMerch ? `Purchase for ₹${eventData.price}` : `Register for ₹${eventData.price || 'Free'}`;
  let isBtnDisabled = false;

  if (isDeadlinePassed) {

    btnText = "Registration Closed (Deadline Passed)";
    isBtnDisabled = true;
  } 
  
  else if (isFull) {
    btnText = isMerch ? "Out of Stock" : "Fully Booked";
    isBtnDisabled = true; 
  }

  return (

    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        
        <div className="bg-gray-900 px-8 py-10 text-white relative">
          <div className="absolute top-4 right-4 flex gap-2">
             <span className="bg-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase">{eventData.type}</span>
             <span className="bg-white text-gray-900 px-3 py-1 rounded-full text-xs font-bold uppercase">{eventData.eligibility}</span>
          </div>
          <h1 className="text-4xl font-black mb-2">{eventData.name}</h1>
          <p className="text-gray-400 font-medium">By: <span className="text-white font-bold">{eventData.organizer?.firstname || 'Organizer'}</span></p>
        </div>

        <div className="p-8">

          {message.text && (
            <div className={`mb-6 p-4 rounded-lg font-bold border ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
              {message.text}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="md:col-span-2 space-y-6">
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2">About this {isMerch ? 'Item' : 'Event'}</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{eventData.description}</p>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-4">

              <div>
                <p className="text-xs text-gray-500 font-bold uppercase">Date</p>
                <p className="font-bold text-gray-900">{new Date(eventData.date).toLocaleDateString()}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500 font-bold uppercase">Deadline</p>
                <p className={`font-bold ${isDeadlinePassed ? 'text-red-600' : 'text-gray-900'}`}>
                  {new Date(eventData.registrationdeadline).toLocaleDateString()}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500 font-bold uppercase">{isMerch ? 'Stock Availability' : 'Capacity'}</p>
                <p className="font-bold text-gray-900">
                  {eventData.limit ? `${eventData.registrationCount || 0} / ${eventData.limit}` : 'Unlimited'}
                </p>
              </div>
        
            </div>
          </div>

          <div className="border-t pt-6 text-center">

            {isMerch ? (
              
              <div className="mt-4 border-2 border-dashed border-gray-300 p-6 rounded-xl bg-gray-50 max-w-lg mx-auto">
                <h3 className="font-black text-lg mb-2 text-gray-800">Upload Payment Proof</h3>
                <p className="text-sm text-gray-500 mb-4">Please attach a screenshot of your UPI/Bank transfer.</p>
                
                <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => setFile(e.target.files[0])} 
                    disabled={isBtnDisabled || processing}
                    className="mb-4 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 disabled:opacity-50 cursor-pointer" 
                />
                
                <button 
                    onClick={handleMerchPurchase} 
                    disabled={isBtnDisabled || processing || !file}
                    className={`w-full md:w-auto px-10 py-4 rounded-xl font-black text-lg transition ${isBtnDisabled || processing || !file ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                >
                    {processing ? 'Processing...' : 'Submit Payment Proof'}
                </button>
              </div>
            ) : (

              <button 
                onClick={handleRegister}
                disabled={isBtnDisabled || processing}
                className={`w-full md:w-auto px-10 py-4 rounded-xl font-black text-lg transition ${isBtnDisabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                {processing ? 'Processing...' : btnText}
              </button>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default ParticipantEventDetails;