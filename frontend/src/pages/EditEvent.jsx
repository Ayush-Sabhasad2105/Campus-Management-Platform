import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const EditEvent = () => {

  const { id } = useParams();
  const navigate = useNavigate();
  const [eventData, setEventData] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const fetchEvent = async () => {

      try {

        const res = await axios.get(`https://felicity-backend-j14j.onrender.com/api/events/${id}`, config);
  
        const data = res.data;
        if(data.date) data.date = new Date(data.date).toISOString().slice(0, 16);
        if(data.enddate) data.enddate = new Date(data.enddate).toISOString().slice(0, 16);
        if(data.registrationdeadline) data.registrationdeadline = new Date(data.registrationdeadline).toISOString().slice(0, 16);
        
        setEventData(data);
      } 
      
      catch (err) {
        setError("Failed to load event data.");
      }
    };

    fetchEvent();
  }, [id]);

  if (error) return <div className="p-8 text-center text-red-500 text-xl font-bold"> {error}</div>;
  if (!eventData) return <div className="p-8 text-center text-gray-500">Loading Event...</div>;

  const isDraft = eventData.status === 'Draft';
  const isPublished = eventData.status === 'Published';
  const isLocked = ['Ongoing', 'Completed', 'Closed'].includes(eventData.status);
  const formLocked = eventData.registrationCount > 0 || !isDraft;

  const handleChange = (e) => {
    setEventData({ ...eventData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e, newStatus = null) => {

    if (e) e.preventDefault();
    setError('');
    setSuccess('');

    const payload = { ...eventData };
    if (newStatus) payload.status = newStatus;

    try {

      const res = await axios.put(`https://felicity-backend-j14j.onrender.com/api/events/${id}`, payload, config);
      setSuccess(res.data.message || "Event Updated!");
      setEventData(res.data.event);

      if (newStatus === 'Published') {

        setTimeout(() => navigate('/organizer/dashboard'), 2000);
      }
    } 
    
    catch (err) {
      setError(err.response?.data?.message || 'Failed to update event');
    }
  };

  return (

    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl overflow-hidden">
        
        <div className={`px-6 py-4 ${isDraft ? 'bg-gray-600' : isPublished ? 'bg-blue-600' : 'bg-red-600'}`}>
          <h2 className="text-2xl font-bold text-white">
            Editing Event: {eventData.name} ({eventData.status})
          </h2>
        </div>

        <div className="p-6 sm:p-8">
          {error && <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">{error}</div>}
          {success && <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700">{success}</div>}

          {isLocked && (
            <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800">
              <strong>Strict Mode:</strong> This event is {eventData.status}. You cannot edit details anymore. You can only change the status.
            </div>
          )}

          <form onSubmit={(e) => handleUpdate(e)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700">Event Name</label>
                <input type="text" name="name" value={eventData.name} onChange={handleChange} disabled={!isDraft} className="mt-1 w-full p-2 border rounded shadow-sm disabled:bg-gray-100 disabled:text-gray-500" />
                {!isDraft && <span className="text-xs text-red-500">Locked after Draft phase.</span>}
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700">Description</label>
                <textarea name="description" rows="3" value={eventData.description} onChange={handleChange} disabled={isLocked} className="mt-1 w-full p-2 border rounded shadow-sm disabled:bg-gray-100"></textarea>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700">Registration Deadline</label>
                <input type="datetime-local" name="registrationdeadline" value={eventData.registrationdeadline} onChange={handleChange} disabled={isLocked} className="mt-1 w-full p-2 border rounded shadow-sm disabled:bg-gray-100" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700">Max Participants Limit</label>
                <input type="number" name="limit" value={eventData.limit || ''} onChange={handleChange} disabled={isLocked} className="mt-1 w-full p-2 border rounded shadow-sm disabled:bg-gray-100" />
              </div>
            </div>

            <div className="md:col-span-2 bg-gray-50 p-6 rounded-lg border border-gray-200 mt-6">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="text-lg font-bold text-gray-900">Custom Registration Form</h3>
                
                {formLocked ? (

                  <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full border border-red-200">
                     Form Locked
                  </span>
                ) : (

                  <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full border border-green-200">
                     Draft Mode (Unlocked)
                  </span>
                )}
              </div>

              {eventData.customForm && eventData.customForm.length > 0 ? (

                <div className="space-y-3">
                  {eventData.customForm.map((field, index) => (

                    <div key={index} className="bg-white p-3 rounded shadow-sm border border-gray-200 flex justify-between items-center opacity-75">
                      <div>
                        <span className="font-bold text-gray-800">{field.label}</span>
                        <span className="ml-2 text-xs text-gray-500 uppercase bg-gray-100 px-2 py-1 rounded">{field.fieldType}</span>
                      </div>

                      {field.isRequired && <span className="text-xs text-red-500 font-bold">Required</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm italic">No custom questions were added for this event.</p>
              )}
            </div>

            <div className="pt-6 border-t flex flex-wrap gap-4">
              
              {!isLocked && (
                <button type="submit" className="bg-gray-800 text-white font-bold py-2 px-6 rounded hover:bg-gray-900 transition">
                  Save Changes
                </button>
              )}

              {isDraft && (
                <button type="button" onClick={(e) => handleUpdate(e, 'Published')} className="bg-blue-600 text-white font-bold py-2 px-6 rounded hover:bg-blue-700 transition">
                  Publish Event Now
                </button>
              )}

              {isPublished && (
                <button type="button" onClick={(e) => handleUpdate(e, 'Closed')} className="bg-red-600 text-white font-bold py-2 px-6 rounded hover:bg-red-700 transition">
                  Close Registrations
                </button>
              )}

              {(eventData.status === 'Ongoing' || eventData.status === 'Published') && (
                <button type="button" onClick={(e) => handleUpdate(e, 'Completed')} className="bg-green-600 text-white font-bold py-2 px-6 rounded hover:bg-green-700 transition">
                  Mark as Completed
                </button>
              )}

            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditEvent;