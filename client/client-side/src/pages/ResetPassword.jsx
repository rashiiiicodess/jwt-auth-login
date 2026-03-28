import React, { useContext, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";

const ResetPassword = () => {
    const { backendUrl, isLoggedIn } = useContext(AppContext);
    const navigate = useNavigate();

    // 1. Logic Guard: Redirect if already logged in
    useEffect(() => {
        if (isLoggedIn) {
            navigate('/');
        }
    }, [isLoggedIn, navigate]);

    // 2. State Management
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const inputRefs = useRef([]);

    // --- Step 1: Request Reset OTP ---
    const sendOtpHandler = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const { data } = await axios.post(backendUrl + '/api/auth/send-reset-otp', { email });
            if (data.success) {
                toast.success(data.message);
                setStep(2);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    // --- Step 2: Collect OTP locally ---
    const verifyOtpHandler = (e) => {
        e.preventDefault();
        const otpValue = inputRefs.current.map(input => input.value).join('');
        if (otpValue.length < 6) {
            return toast.error("Please enter the full 6-digit OTP");
        }
        setOtp(otpValue); // Store OTP to send in Step 3
        setStep(3);
    };

    // --- Step 3: Final Reset (Sends Email + OTP + New Password) ---
    const resetPasswordHandler = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const { data } = await axios.post(backendUrl + '/api/auth/reset-password', { 
                email, 
                otp, 
                newPassword 
            });

            if (data.success) {
                toast.success(data.message);
                navigate('/login');
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    // Helper for OTP Input UI
    const handleInput = (e, index) => {
        if (e.target.value.length > 0 && index < 5) inputRefs.current[index + 1].focus();
    };
    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && e.target.value === '' && index > 0) inputRefs.current[index - 1].focus();
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-6">
            {/* Simple Home Link */}
            <div 
                onClick={() => navigate('/')} 
                className="absolute top-10 left-10 text-slate-900 cursor-pointer font-semibold"
            >
                ← Back to Home
            </div>

            <div className="bg-slate-900 p-8 rounded-2xl shadow-2xl w-full max-w-md text-center">
                
                {/* STEP 1: Email Form */}
                {step === 1 && (
                    <form onSubmit={sendOtpHandler}>
                        <h1 className="text-white text-2xl font-bold mb-3">Forgot Password?</h1>
                        <p className="text-indigo-300 mb-8 text-sm">Enter your email to receive a reset code.</p>
                        <div className="mb-6 flex items-center gap-3 w-full px-5 py-3 rounded-full bg-[#333A5C]">
                            <input 
                                type="email" 
                                placeholder="Email address" 
                                className="bg-transparent outline-none text-white w-full" 
                                value={email} 
                                onChange={e => setEmail(e.target.value)} 
                                required 
                            />
                        </div>
                        <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-medium transition-all">
                            {loading ? "Sending..." : "Send Reset Link"}
                        </button>
                        <p onClick={() => navigate('/login')} className="mt-6 text-indigo-400 text-sm cursor-pointer hover:underline">
                            Remembered? Login here
                        </p>
                    </form>
                )}

                {/* STEP 2: OTP Form */}
                {step === 2 && (
                    <form onSubmit={verifyOtpHandler}>
                        <h1 className="text-white text-2xl font-bold mb-3">Check Your Email</h1>
                        <p className="text-indigo-300 mb-8 text-sm">We sent a 6-digit code to {email}</p>
                        <div className="flex justify-between gap-2 mb-8">
                            {Array(6).fill(0).map((_, index) => (
                                <input 
                                    type="text" 
                                    maxLength='1' 
                                    key={index} 
                                    required 
                                    ref={e => inputRefs.current[index] = e} 
                                    onInput={(e) => handleInput(e, index)} 
                                    onKeyDown={(e) => handleKeyDown(e, index)} 
                                    className="w-12 h-14 bg-[#333A5C] text-white text-center text-2xl font-bold rounded-xl focus:border-indigo-500 outline-none" 
                                />
                            ))}
                        </div>
                        <button className="w-full py-3 bg-indigo-600 text-white rounded-full font-medium">Continue</button>
                        <p onClick={() => setStep(1)} className="mt-6 text-gray-400 text-sm cursor-pointer hover:underline">
                            Try a different email
                        </p>
                    </form>
                )}

                {/* STEP 3: New Password Form */}
                {step === 3 && (
                    <form onSubmit={resetPasswordHandler}>
                        <h1 className="text-white text-2xl font-bold mb-3">Secure Your Account</h1>
                        <p className="text-indigo-300 mb-8 text-sm">Enter a strong new password.</p>
                        <div className="mb-6 flex items-center gap-3 w-full px-5 py-3 rounded-full bg-[#333A5C]">
                            <input 
                                type="password" 
                                placeholder="New Password" 
                                className="bg-transparent outline-none text-white w-full" 
                                value={newPassword} 
                                onChange={e => setNewPassword(e.target.value)} 
                                required 
                                minLength={6}
                            />
                        </div>
                        <button className="w-full py-3 bg-indigo-600 text-white rounded-full font-medium">
                            {loading ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;