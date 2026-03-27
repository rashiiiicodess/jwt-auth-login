import React, { useState, useContext } from 'react' // Added useContext
import { useNavigate } from 'react-router-dom'
import { AppContext } from "../context/AppContext"
import axios from 'axios'
import { toast } from 'react-toastify' // Recommended for better UX

const Login = () => {
  const navigate = useNavigate()
  
  // Destructure with the corrected spelling
  const { backendUrl, setIsLoggedin, setUserData,getUserData } = useContext(AppContext);

  const [state, setState] = useState('Sign Up');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try {
        axios.defaults.withCredentials = true;

        if (state === 'Sign Up') {
            const { data } = await axios.post(backendUrl + '/api/auth/register', { name, email, password });

            if (data.success) {
                setIsLoggedin(true);
                getUserData()
                setUserData(data.userData); // Store user info if returned
                toast.success(data.message || "Registered Successfully!");
                navigate('/');
            } else {
                toast.error(data.message);
            }
        } else {
            const { data } = await axios.post(backendUrl + '/api/auth/login', { email, password });

            if (data.success) {
                setIsLoggedin(true);
                getUserData();
                setUserData(data.userData);
                navigate('/');
            } else {
                toast.error(data.message);
            }
        }
    } catch (err) {
        toast.error(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className='flex items-center justify-center min-h-screen px-6 bg-gradient-to-br from-blue-50 to-indigo-100'>
      <div className='bg-slate-900 p-10 rounded-2xl shadow-2xl w-full sm:w-96 text-indigo-300 text-sm'>
        <h2 className='text-3xl font-semibold text-white text-center mb-3'>
          {state === "Sign Up" ? 'Create Account' : 'Login'}
        </h2>
        <p className='text-center text-sm mb-6'>
          {state === "Sign Up" ? 'Create your Account' : 'Login to your account!'}
        </p>

        <form onSubmit={onSubmitHandler}>
          {state === "Sign Up" && (
            <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
              <input 
                onChange={e => setName(e.target.value)} 
                value={name}
                className='bg-transparent outline-none text-white w-full'
                type="text" placeholder="Full Name" required 
              />
            </div>
          )}

          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
            <input 
              onChange={e => setEmail(e.target.value)} 
              value={email}
              className='bg-transparent outline-none text-white w-full'
              type="email" placeholder="Email id" required 
            />
          </div>

          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
            <input 
              onChange={e => setPassword(e.target.value)} 
              value={password}
              className='bg-transparent outline-none text-white w-full'
              type="password" placeholder="Password" required 
            />
          </div>

          <p onClick={() => navigate('/reset-password')} className='mb-4 text-indigo-500 cursor-pointer hover:underline'>
            Forgot Password?
          </p>

          <button className='w-full py-3 rounded-full bg-gradient-to-r from-indigo-500 to-indigo-900 text-white font-medium cursor-pointer'>
            {state}
          </button>
        </form>

        <div className='mt-6 text-center text-gray-400'>
            {state === "Sign Up" ? (
                <p>Already have an account? <span onClick={() => setState('Login')} className='text-blue-400 cursor-pointer underline'>Login here</span></p>
            ) : (
                <p>Don't have an account? <span onClick={() => setState('Sign Up')} className='text-blue-400 cursor-pointer underline'>Sign up</span></p>
            )}
        </div>
      </div>
    </div>
  )
}

export default Login