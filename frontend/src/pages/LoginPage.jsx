
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { URL } from '../../url';
import { Building2, Mail, Lock } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const url=import.meta.env.VITE_URL

  async function handleData() {
    if (!email || !password) {
      setError("All fields are required!");
      return;
    }
    setLoading(true);
    setError(""); // Clear any previous errors

    try {
      // First try a direct login with exact admin credentials
      const trimmedEmail = email.trim().toLowerCase();
      
      if (trimmedEmail === 'admin123@gmail.com') {
        if (password !== 'admin123') {
          setError("Invalid admin credentials");
          return;
        }
      }

      console.log('Attempting login with:', { email: trimmedEmail });
      
      // Make the login request
      const res = await axios.post('http://localhost:3001/api/auth/login', {
        email: trimmedEmail,
        password: password
      });

      console.log('Login response:', res.data);

      if (res.data && res.data.token && res.data.user) {
        // Store authentication data
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        localStorage.setItem("loginstatus", "true");

        // Log success and redirect
        console.log('Login successful, redirecting...');

        if (res.data.user.role === "Admin") {
          navigate("/admin");
        } else {
          navigate("/clientdashboard");
        }
      } else {
        console.error('Invalid response structure:', res.data);
        setError("Received invalid response from server");
      }
    } catch (error) {
      console.error('Login error:', error);

      if (error.response) {
        // The server responded with an error
        console.error('Server error:', error.response.data);
        setError(error.response.data.message || "Invalid credentials");
      } else if (error.request) {
        // The request was made but no response was received
        console.error('No response received:', error.request);
        setError("Unable to connect to server. Please try again.");
      } else {
        // Something happened in setting up the request
        console.error('Request setup error:', error.message);
        setError("An error occurred while logging in");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-[#111111] rounded-2xl shadow-2xl p-8 transform hover:scale-[1.02] transition-transform duration-300">
          <div className="flex justify-center mb-8">
            <Building2 className="text-orange-500 w-12 h-12" />
          </div>
          <h2 className="text-3xl font-bold text-white text-center mb-8">Welcome Back</h2>
          
          <div className="space-y-6">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                type="email"
                placeholder="Email"
                className="w-full bg-[#1a1a1a] text-white pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                type="password"
                placeholder="Password"
                className="w-full bg-[#1a1a1a] text-white pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 text-red-500 p-3 rounded-lg text-center text-sm">
                {error}
              </div>
            )}

            <button 
              onClick={handleData}
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-lg font-medium 
                         hover:from-orange-600 hover:to-orange-700 transform hover:-translate-y-0.5 transition-all
                         focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-gray-900
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <p className="text-gray-400 text-center">
              New here?{' '}
              <Link to="/signup" className="text-orange-500 hover:text-orange-400 font-medium">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;