import React, { useContext, useRef, useEffect, useState } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const EmailVerify = () => {
    const navigate = useNavigate();
    
    // Destructuring with your new naming convention
    const { backendUrl, isLoggedin, userData, getUserData } = useContext(AppContext);
    const inputRefs = useRef([]);
    const [loading, setLoading] = useState(false);

    // Guard: Manage access based on login and verification status
    useEffect(() => {
        // 1. If user is NOT logged in, they shouldn't be here
        if (!isLoggedin) {
            navigate('/login');
        }
        // 2. If user IS logged in and ALREADY verified, send them home
        if (isLoggedin && userData?.isAccountVerified) {
            navigate('/');
        }
    }, [isLoggedin, userData, navigate]);

    const handleInput = (e, index) => {
        if (e.target.value.length > 0 && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handlePaste = (e) => {
        const paste = e.clipboardData.getData('text');
        const pasteArray = paste.split('').slice(0, 6);
        pasteArray.forEach((char, index) => {
            if (inputRefs.current[index]) {
                inputRefs.current[index].value = char;
            }
        });
        const nextIndex = Math.min(pasteArray.length, 5);
        inputRefs.current[nextIndex].focus();
    };

    const onSubmitHandler = async (e) => {
        try {
            e.preventDefault();
            setLoading(true);

            const otp = inputRefs.current.map(input => input.value).join('');

            axios.defaults.withCredentials = true;
            const { data } = await axios.post(backendUrl + '/api/auth/verify-account', { otp });
            
            if (data.success) {
                toast.success(data.message);
                await getUserData(); // Update global state
                navigate('/');
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    // Prevent rendering the form briefly if state is still loading
    if (!isLoggedin) return null;

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-6">
            <div 
                onClick={() => navigate('/')} 
                className="absolute top-10 left-10 text-slate-900 cursor-pointer font-semibold flex items-center gap-2"
            >
                ← Back to Home
            </div>

            <form onSubmit={onSubmitHandler} className="bg-slate-900 p-8 rounded-2xl shadow-2xl w-full max-w-md text-center">
                <h1 className="text-white text-3xl font-bold mb-3">Verify OTP</h1>
                <p className="text-indigo-300 mb-8">
                    Sent to: <span className="text-white">{userData?.email}</span>
                </p>

                <div className="flex justify-between gap-2 mb-8" onPaste={handlePaste}>
                    {Array(6).fill(0).map((_, index) => (
                        <input 
                            type="text" 
                            maxLength='1' 
                            key={index} 
                            required 
                            ref={e => inputRefs.current[index] = e} 
                            onInput={(e) => handleInput(e, index)} 
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            className="w-12 h-14 bg-[#333A5C] text-white text-center text-2xl font-bold rounded-xl border border-transparent focus:border-indigo-500 outline-none transition-all"
                        />
                    ))}
                </div>

                <button 
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3.5 rounded-full text-white font-semibold text-lg transition-all
                        ${loading ? 'bg-indigo-800' : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg'}
                    `}
                >
                    {loading ? "Verifying..." : "Verify Account"}
                </button>
            </form>
        </div>
    );
};

export default EmailVerify;