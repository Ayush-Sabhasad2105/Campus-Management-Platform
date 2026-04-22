import { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const OrganizerScanner = () => {

    const { id } = useParams(); 
    const [status, setStatus] = useState({ type: '', msg: '' });
    const [lastScanned, setLastScanned] = useState('---');

    const token = localStorage.getItem('token');

    useEffect(() => {

        const scanner = new Html5QrcodeScanner("reader", {
            fps: 10,
            qrbox: { width: 250, height: 250 },
        });

        scanner.render(onScanSuccess, onScanError);

        async function onScanSuccess(decodedText) {

            try {

                scanner.pause(true); 
                
                const res = await axios.post('https://felicity-backend-j14j.onrender.com/api/events/check-in', 
                    { ticketId: decodedText, eventId: id },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                
                setStatus({ type: 'success', msg: res.data.message });
                setLastScanned(decodedText);
                
                setTimeout(() => { scanner.resume(); setStatus({ type: '', msg: '' }); }, 3000);
            } 
            
            catch (err) {
                setStatus({ type: 'error', msg: err.response?.data?.message || "Invalid QR Code" });
                setTimeout(() => { scanner.resume(); setStatus({ type: '', msg: '' }); }, 3000);
            }
        }

        function onScanError(err) { 
        }

        return () => {
            scanner.clear().catch(error => console.error("Failed to clear scanner", error));
        };

    }, [id, token]);

    return (

        <div className="min-h-screen bg-gray-900 text-white p-6 md:p-10 flex flex-col items-center">

            <div className="w-full max-w-lg mb-6 flex justify-between items-center">
                <Link to={`/organizer/events/${id}`} className="text-gray-400 hover:text-white font-bold">&larr; Back to Event</Link>
                <h1 className="text-xl font-black uppercase tracking-widest text-blue-400">Scanner</h1>
            </div>
            
            <div className="w-full max-w-lg bg-white rounded-xl overflow-hidden shadow-2xl p-2">
                <div id="reader" className="w-full text-black"></div>
            </div>

            {status.msg && (

                <div className={`mt-6 p-4 rounded-lg font-bold text-center w-full max-w-lg text-lg ${
                    status.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                }`}>
                    {status.msg}
                </div>
            )}

            <div className="mt-8 bg-gray-800 p-6 rounded-xl text-center border border-gray-700 w-full max-w-lg">
                <p className="text-gray-400 text-sm uppercase font-bold mb-2">Last Scanned Ticket</p>
                <p className="text-3xl font-mono font-black text-gray-100">{lastScanned}</p>
            </div>
        </div>
    );
};

export default OrganizerScanner;