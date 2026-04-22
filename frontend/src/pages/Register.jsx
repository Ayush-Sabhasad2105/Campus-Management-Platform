import { useState } from "react";
import axios from 'axios';
import { useNavigate, Link } from "react-router-dom";

const Register = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({

        firstname: '',
        lastname: '',
        email: '',
        password: '',
        phonenumber: '',
        isIIIT: false,
        collegename: '',

    });

    const [error, setError] = useState('');

    const isIIITemail = formData.email.endsWith('@iiit.ac.in') || formData.email.endsWith('@students.iiit.ac.in') || formData.email.endsWith('@research.iiit.ac.in');

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError('');

        const submissionData = {
            ...formData,
            isIIIT: isIIITemail
        };

        try {

            const res = await axios.post('https://felicity-backend-j14j.onrender.com/api/auth/register', submissionData);
            alert(res.data.message || 'Registration Successful! Please Login.');
            navigate('/login');
        }

        catch (err) {

            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (

        <div className="flex justify-center pt-12 pb-12 px-4">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">Student Registration</h2>

                {error && <div className="bg-red-100 text-red-700 p-2 mb-4 rounded text-center text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div className="grid grid-cols-2 gap-4">
                        <input name="firstname" placeholder="First Name" onChange={handleChange} className="p-2 border rounded" required />
                        <input name="lastname" placeholder="Last Name" onChange={handleChange} className="p-2 border rounded" required />
                    </div>

                    <input name="email" type="email" placeholder="Email Address" onChange={handleChange} className="w-full p-2 border rounded" required />
                    <input name="password" type="password" placeholder="Password" onChange={handleChange} className="w-full p-2 border rounded" required />
                    <input name="phonenumber" placeholder="Phone Number" onChange={handleChange} className="w-full p-2 border rounded" required />

                    {!isIIITemail ? (
                        <input
                            name="collegename"
                            placeholder="College Name"
                            onChange={handleChange}
                            className="w-full p-2 border rounded bg-yellow-50 transition-all"
                            required={!isIIITemail}
                        />
                    ) : (
                        <input
                            name="rollnumber"
                            placeholder="IIIT Roll Number"
                            onChange={handleChange}
                            className="w-full p-2 border rounded bg-blue-50 transition-all"
                            required={isIIITemail}
                        />
                    )}

                    <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition">
                        Register
                    </button>
                </form>

                <p className="mt-4 text-center text-sm">
                    Already have an account? <Link to="/login" className="text-blue-500 font-bold hover:underline">Login here</Link>
                </p>
            </div>
        </div>
    );

};

export default Register;