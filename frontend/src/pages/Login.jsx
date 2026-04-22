import { useState } from 'react';
import { useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {

    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {

        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (token && userStr) {

            const user = JSON.parse(userStr);
            if (user.role === 'admin') navigate('/admin/dashboard');
            else if (user.role === 'organizer') navigate('/organizer/dashboard');
            else navigate('/participant/dashboard');
        }

    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError('');

        try {

            const res = await axios.post('https://felicity-backend-j14j.onrender.com/api/auth/login', formData);

            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            const role = res.data.user.role;

            if (role === 'admin') {

                navigate('/admin/dashboard');
            }

            else if (role === 'organizer') {

                navigate('/organizer/dashboard');
            }

            else {

                navigate('/participant/dashboard');
            }

        }

        catch (err) {

            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (

        <div className="flex justify-center pt-12 pb-12 px-4">
            <div className="bg-white p-8 rounded shadow-md w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">Felicity Login</h2>

                {error && <p className="text-red-500 bg-red-100 p-2 text-center rounded mb-4">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700">Email</label>
                        <input
                            type="email"
                            name="email"
                            className="w-full px-3 py-2 border rounded"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="w-full px-3 py-2 border rounded"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                    >
                        Login
                    </button>


                </form>

                <div className="mt-6 flex flex-col space-y-3 text-center text-sm">
                    <p className="text-gray-600">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-blue-600 font-bold hover:underline">
                            Register here
                        </Link>
                    </p>

                    <Link to="/request-reset" className="text-blue-600 font-bold hover:underline">
                        Forgot your Organizer password?
                    </Link>
                </div>

            </div>
        </div>
    );
};

export default Login;