import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'

const Navbar = () => {
    const navigate = useNavigate();
    // Fixed typos: backendUrl and setIsLoggedin
    const { userData, backendUrl, setUserData, setIsLoggedin } = useContext(AppContext)
      const sendVerificationOtp = async () => {
        try {
            axios.defaults.withCredentials = true;
            const { data } = await axios.post(backendUrl + '/api/auth/send-verify-otp');
    
            if (data.success) {
                navigate('/email-verify');
                toast.success(data.message);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    }
    const logout = async () => {
        try {
            axios.defaults.withCredentials = true;
            const { data } = await axios.post(backendUrl + '/api/auth/logout')
            
            if (data.success) {
                setIsLoggedin(false)
                setUserData(false)
                navigate('/')
                toast.success("Logged out successfully")
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <div className='w-full flex justify-between items-center p-4 sm:p-6 sm:px-24 absolute top-0 z-10'>
            {/* Logo */}
            <div 
                onClick={() => navigate('/')} 
                className='text-2xl font-bold cursor-pointer'
            >
                Logsy
            </div>

            {userData ? (
                // Profile Circle with Dropdown
                <div className='relative group flex items-center justify-center bg-slate-900 text-white w-10 h-10 rounded-full cursor-pointer'>
                    {userData.name[0].toUpperCase()}
                    
                    {/* Dropdown Menu */}
                    <div className='absolute top-0 right-0 pt-12 text-black hidden group-hover:block z-20'>
                        <ul className='list-none m-0 p-2 bg-gray-100 text-sm rounded border border-gray-300 min-w-32 shadow-lg'>
                            {!userData.isAccountVerified && (
                                <li 
                                    onClick={sendVerificationOtp}
                                    className='py-1 px-2 hover:bg-gray-200 cursor-pointer border-b border-gray-200'
                                >
                                    Verify Email
                                </li>
                            )}
                            <li 
                                onClick={logout}
                                className='py-1 px-2 hover:bg-gray-200 cursor-pointer text-red-600 font-medium'
                            >
                                Logout
                            </li>
                        </ul>
                    </div>
                </div>
            ) : (
                <button 
                    onClick={() => navigate('/login')}
                    className='flex items-center gap-2 border border-gray-500 rounded-full px-8 py-2.5 text-gray-800 hover:bg-gray-100 transition-all cursor-pointer'
                >
                    Login
                </button>
            )}
        </div>
    )
}

export default Navbar