import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateEvent = () => {
    
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [eventData, setEventData] = useState({

    name: '',
    description: '',
    type: 'Normal',
    eligibility: 'Open-to-All',
    tags: '',
    date: '',
    enddate: '',
    registrationdeadline: '',
    location: '',
    limit: '',
    price: 0
  });

  const [customForm, setCustomForm] = useState([]);

  const handleBasicChange = (e) => {
    setEventData({ ...eventData, [e.target.name]: e.target.value });
  };

  const addCustomField = () => {
    setCustomForm([...customForm, { label: '', fieldType: 'text', options: '', isRequired: false }]);
  };

  const updateCustomField = (index, field, value) => {
    const updatedForm = [...customForm];
    updatedForm[index][field] = value;
    setCustomForm(updatedForm);
  };

  const removeCustomField = (index) => {
    const updatedForm = [...customForm];
    updatedForm.splice(index, 1);
    setCustomForm(updatedForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    const formattedData = {

      ...eventData,
      tags: eventData.tags.split(',').map(tag => tag.trim()),
      limit: eventData.limit ? parseInt(eventData.limit) : null,
      price: eventData.price ? parseInt(eventData.price) : 0,
      
      customForm: customForm.map(field => ({

        label: field.label,
        fieldType: field.fieldType,
        isRequired: field.isRequired,
        options: (field.fieldType === 'dropdown' || field.fieldType === 'checkbox') ? field.options.split(',').map(opt => opt.trim()) : []

      }))
    };

    try {

      const res = await axios.post('https://felicity-backend-j14j.onrender.com/api/events/create', formattedData, config);
      setSuccess(" Event Draft Created Successfully! Redirecting...");
      setTimeout(() => navigate('/organizer/dashboard'), 2000); 
    } 
    
    catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    }
  };

  return (

    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl overflow-hidden">
        
        <div className="bg-blue-600 px-6 py-4">
          <h2 className="text-2xl font-bold text-white">Create New Event</h2>
          <p className="text-blue-100 text-sm">This event will be saved as a Draft so you can review it before publishing.</p>
        </div>

        <div className="p-6 sm:p-8">
          {error && <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">{error}</div>}
          {success && <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700">{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* --- 1st section - basic details--- */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">1. Basic Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Event Name *</label>
                  <input type="text" name="name" required onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Description *</label>
                  <textarea name="description" required rows="3" onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm"></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Event Type</label>
                  <select name="type" onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm">
                    <option value="Normal">Normal Event</option>
                    <option value="Merchandise">Merchandise / Store</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Eligibility</label>
                  <select name="eligibility" onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm">
                    <option value="Open-to-All">Open to All</option>
                    <option value="IIIT-Only">IIIT Students Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Tags (comma separated)</label>
                  <input type="text" name="tags" placeholder="e.g., coding, cultural, dance" onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Venue / Location</label>
                  <input type="text" name="location" onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>
              </div>
            </div>

            {/* ---2nd section - dates and pricing --- */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">2. Dates & Capacities</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Date *</label>
                  <input type="datetime-local" name="date" required onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Date *</label>
                  <input type="datetime-local" name="enddate" required onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Registration Deadline *</label>
                  <input type="datetime-local" name="registrationdeadline" required onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Registration Fee (₹)</label>
                  <input type="number" name="price" placeholder="0 for Free" onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Max Participants (Optional)</label>
                  <input type="number" name="limit" placeholder="Leave blank for unlimited" onChange={handleBasicChange} className="mt-1 w-full p-2 border rounded shadow-sm" />
                </div>
              </div>
            </div>

            {/* --- 3rd section - form builder --- */}
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="text-lg font-bold text-gray-900">3. Custom Registration Form</h3>
                <button type="button" onClick={addCustomField} className="bg-green-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-green-700">
                  + Add Custom Question
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-4">Ask participants for specific information (e.g., GitHub Link, T-Shirt Size, CV Upload).</p>

              {customForm.length === 0 && <p className="text-gray-400 italic text-center py-4">No custom questions added. Default details (Name, Email) are collected automatically.</p>}

              <div className="space-y-4">
                {customForm.map((field, index) => (
                  <div key={index} className="bg-white p-4 rounded shadow-sm border border-gray-300 flex flex-col md:flex-row gap-4 items-start">
                    
                    <div className="flex-1 w-full">
                      <label className="block text-xs font-bold text-gray-600 uppercase">Question Label</label>
                      <input type="text" placeholder="e.g., What is your T-Shirt Size?" value={field.label} onChange={(e) => updateCustomField(index, 'label', e.target.value)} className="mt-1 w-full p-2 border rounded bg-gray-50" required />
                    </div>

                    <div className="w-full md:w-48">
                      <label className="block text-xs font-bold text-gray-600 uppercase">Answer Type</label>
                      <select value={field.fieldType} onChange={(e) => updateCustomField(index, 'fieldType', e.target.value)} className="mt-1 w-full p-2 border rounded bg-gray-50">
                        <option value="text">Short Text</option>
                        <option value="dropdown">Dropdown</option>
                        <option value="checkbox">Multiple Choice</option>
                        <option value="file">File Upload (PDF/Img)</option>
                      </select>
                    </div>

                    {(field.fieldType === 'dropdown' || field.fieldType === 'checkbox') && (
                      <div className="flex-1 w-full">
                        <label className="block text-xs font-bold text-gray-600 uppercase">Options (Comma Separated)</label>
                        <input type="text" placeholder="e.g., Small, Medium, Large" value={field.options} onChange={(e) => updateCustomField(index, 'options', e.target.value)} className="mt-1 w-full p-2 border rounded bg-gray-50" required />
                      </div>
                    )}

                    <div className="flex items-center mt-6 space-x-2">
                      <input type="checkbox" checked={field.isRequired} onChange={(e) => updateCustomField(index, 'isRequired', e.target.checked)} className="w-5 h-5 text-blue-600" />
                      <label className="text-sm font-medium text-gray-700">Required</label>
                    </div>

                    <button type="button" onClick={() => removeCustomField(index)} className="mt-6 text-red-500 hover:text-red-700 font-bold p-2">
                      X
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <button type="submit" className="w-full bg-blue-600 text-white text-lg font-bold py-4 rounded-lg hover:bg-blue-700 shadow-lg transition transform hover:-translate-y-1">
                Save as Draft
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;

