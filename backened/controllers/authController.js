import bcrypt from "bcrypt";
import  jwt  from 'jsonwebtoken';
import userModal from "../models/userModel.js";
import transporter from "../config/nodemailer.js";
export const Register=async(req,res)=>{
    const{name,email,password}=req.body;
    if(!name || !password || !email)
        return res.status(400).json({
    success:false,
    message:"Missing Details. Please provide name, email, and password."

    })
    try{
        const existingUser=await userModal.findOne({email})
        if(existingUser)
        {
            return res.status(409).json({ success: false, message: "User already exists" });
        }
        const hashed=await bcrypt.hash(password,10);

        const user = new userModal({
            name,
            email,
            password: hashed
        });
        await user.save();

        const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
        res.cookie('token',token,{
            httpOnly:true,
            secure:process.env.NODE_ENV==='production',
            sameSite:'lax',
            path:'/',
            maxAge:7 * 24 * 60 * 60 * 1000

        })
        const mailOptions={
            from:process.env.SENDER_EMAIL,
            to:email,
            subject: 'Welcome to LogSy',
             text: `Welcome to LogSy. Your account has been created with email id: ${email}`
        }
        await transporter.sendMail(mailOptions);

        res.status(200).json({success:true ,message:"User registered successfully"});

    }
    catch(err)
    {
        console.log(err);
        return res.status(500).json({ 
            success: false, 
            message: err.message 
        });
    }

}

export const login=async(req,res)=>{
    const{email,password}=req.body;

    if(!email ||!password)
    {
         return res.status(400).json({
    success:false,
    message:"Missing Details. Please provide name, email, and password."})

    }
    try{
        const user=await userModal.findOne({email});
        if(!user)
        {
           return res.status(401).json({ success: false, message: "Invalid email or password" });
        } 
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({ 
            success: true, 
            message: "Logged in successfully" 
        });

    }
    catch(err)
    {
        return res.status(500).json({ success: false, message: err.message });
    }
}

export const logout=async(req,res)=>{
    try{
        res.clearCookie('token',{
             httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            
        })
        return res.status(200).json({ 
            success: true, 
            message: "Logged out successfully" 
        });

    }
    catch(err)
    {
        return res.status(500).json({ 
            success: false, 
            message: err.message 
        });
    }
}

export const sendVerifyOtp=async(req,res)=>{
    try{
        const {userId}=req.body;

        const user=await userModal.findById(userId);
        if(user.isAccountVerified)
        {
            return res.status(400).json({ success: false, message: "Account already verified" });
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000));
            user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000; // Valid for 24 hours
        await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Account Verification OTP',
            text: `Your OTP for verifying your account is ${otp}. Use this code to verify your account.`
        };
        await transporter.sendMail(mailOptions);
        return res.status(200).json({ 
            success: true, 
            message: "Verification OTP sent to your email" 
        });
       
    }
    catch(err)
    {
        return res.status(500).json({ success: false, message: err.message });
    }
}

export const verifyEmail=async(req,res)=>{
    const {userId,otp}=req.body;
    if(!userId ||!otp)
    {
        return res.status(400).json({ success: false, message: "Missing Details" });
    }
        try{

        const user = await userModal.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        if (user.verifyOtp === '' || user.verifyOtp !== otp) {
            return res.status(400).json({ success: false, message: "Invalid OTP" });
        }
        if (user.verifyOtpExpireAt < Date.now()) {
            return res.status(400).json({ success: false, message: "OTP Expired" });
        }
        user.isAccountVerified = true;
        user.verifyOtp = ''; // Clear the OTP so it can't be used again
        user.verifyOtpExpireAt = 0;

        await user.save();
           return res.status(200).json({ 
            success: true, 
            message: "Email verified successfully" 
        });

        }
        catch(err)
        {
             return res.status(500).json({ success: false, message: err.message });
        }
    
}

export const isAuthenticated = async (req, res) => {
    try {
        return res.status(200).json({ success: true });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};
export const sendResetOtp=async(req,res)=>{
    const {email}=req.body;
    if(!email)
       return res.status(400).json({ success: false, message: "Email is required" });
    try{
        const user=await userModal.findOne({email});
        if(!user)
            return res.status(404).json({ success: false, message: "User not found" });
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        
        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000;

        await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Password Reset OTP',
            text: `Your OTP for resetting your password is ${otp}. Use this code to reset your password.`
        };

        await transporter.sendMail(mailOptions);

        return res.status(200).json({ success: true, message: "Reset OTP sent to your email" });
    }
    catch(err)
    {
        return res.status(500).json({ success: false, message: err.message });
    }
}

export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.status(400).json({ success: false, message: "Email, OTP, and new password are required" });
    }

    try {
        const user = await userModal.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.resetOtp === "" || user.resetOtp !== otp) {
            return res.status(400).json({ success: false, message: "Invalid OTP" });
        }

        if (user.resetOtpExpireAt < Date.now()) {
            return res.status(400).json({ success: false, message: "OTP Expired" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        user.resetOtp = "";
        user.resetOtpExpireAt = 0;

        await user.save();

        return res.status(200).json({ success: true, message: "Password has been reset successfully" });

    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
}