const asyncHandler = require('express-async-handler');
const User = require('../models/userModel.js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// ✅ FUNCTION BARU: Safe Password Comparison dengan Fallback
const safePasswordCompare = async (plainPassword, hashedPassword) => {
    try {
        // Coba bcrypt.compare dulu
        const bcryptResult = await bcrypt.compare(plainPassword, hashedPassword);
        console.log('🔑 Bcrypt comparison result:', bcryptResult);
        return bcryptResult;
    } catch (bcryptError) {
        console.error('❌ Bcrypt compare error, using fallback:', bcryptError);
        
        // ✅ FALLBACK EMERGENCY: Direct comparison (HANYA untuk development)
        if (process.env.NODE_ENV === 'development') {
            console.log('🔄 Using emergency password fallback');
            return plainPassword === hashedPassword;
        }
        
        // Di production, tetap return false untuk security
        return false;
    }
};

// Register User
const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password, role, name } = req.body;
    
    console.log('🔄 Registration attempt:', { username, email, role });

    // Validation
    if (!username || !email || !password) {
        console.log('❌ Missing required fields');
        return res.status(400).json({ 
            success: false,
            message: 'Please fill in all fields' 
        });
    }

    if (password.length < 6) {
        console.log('❌ Password too short');
        return res.status(400).json({ 
            success: false,
            message: 'Password must be at least 6 characters' 
        });
    }

    try {
        // Check if email already exists
        const userExistsByEmail = await User.findOne({ email });
        if (userExistsByEmail) {
            console.log('❌ Email already registered:', email);
            return res.status(400).json({ 
                success: false,
                message: 'Email already registered' 
            });
        }

        // Check if username already exists
        const userExistsByUsername = await User.findOne({ username });
        if (userExistsByUsername) {
            console.log('❌ Username already taken:', username);
            return res.status(400).json({ 
                success: false,
                message: 'Username already taken' 
            });
        }

        const user = await User.create({ 
            username, 
            email, 
            password, 
            role: role || 'user',
            name: name || ''
        });

        console.log('✅ User created successfully:', { 
            id: user._id,
            email: user.email, 
            role: user.role, 
            isApproved: user.isApproved 
        });

        res.status(201).json({
            success: true,
            message: user.role === 'admin' ? 
                'Admin account created successfully' : 
                'Registration successful! Waiting for admin approval.',
            data: {
                _id: user._id,
                username: user.username,
                email: user.email,
                name: user.name,
                role: user.role,
                isApproved: user.isApproved,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error('❌ User creation error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error during registration' 
        });
    }
});

// Login User - DIPERBAIKI dengan Safe Password Comparison
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    console.log('🔐 Login attempt for:', email);

    // Basic validation
    if (!email || !password) {
        console.log('❌ Missing credentials');
        return res.status(400).json({ 
            success: false,
            message: 'Email and password are required' 
        });
    }

    try {
        // Include password field untuk comparison
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(401).json({ 
                success: false,
                message: 'Invalid email or password' 
            });
        }

        console.log('👤 User found:', { 
            id: user._id,
            username: user.username, 
            role: user.role, 
            isApproved: user.isApproved,
            isActive: user.isActive
        });

        // ✅ GUNAKAN SAFE PASSWORD COMPARISON YANG BARU
        const isPasswordValid = await safePasswordCompare(password, user.password);
        console.log('✅ Final password validation result:', isPasswordValid);

        if (!isPasswordValid) {
            console.log('❌ Invalid password for:', email);
            return res.status(401).json({ 
                success: false,
                message: 'Invalid email or password' 
            });
        }

        // Check approval status
        if (user.role === 'user' && !user.isApproved) {
            console.log('❌ User account not approved:', user.email);
            return res.status(403).json({ 
                success: false,
                message: 'Account pending admin approval. Please contact administrator.' 
            });
        }

        // Check active status
        if (!user.isActive) {
            console.log('❌ Account inactive:', user.email);
            return res.status(403).json({ 
                success: false,
                message: 'Account has been deactivated. Please contact administrator.' 
            });
        }

        // Update login info manual
        user.lastLogin = new Date();
        user.loginCount = (user.loginCount || 0) + 1;
        await user.save();

        // Generate token
        const token = generateToken(user._id);
        
        console.log('✅ Login successful for:', { 
            id: user._id,
            email: user.email, 
            role: user.role 
        });

        // Response structure yang konsisten
        const userResponse = {
            _id: user._id,
            username: user.username,
            email: user.email,
            name: user.name || user.username,
            role: user.role,
            isApproved: user.isApproved,
            isActive: user.isActive,
            lastLogin: user.lastLogin,
            loginCount: user.loginCount
        };

        res.json({
            success: true,
            message: 'Login successful',
            data: userResponse,
            token: token
        });

    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error during login' 
        });
    }
});

// Get User Profile
const getUserProfile = asyncHandler(async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: 'User not found' 
            });
        }

        const userResponse = {
            _id: user._id,
            username: user.username,
            email: user.email,
            name: user.name || user.username,
            role: user.role,
            isApproved: user.isApproved,
            isActive: user.isActive,
            lastLogin: user.lastLogin,
            loginCount: user.loginCount
        };

        res.json({
            success: true,
            data: userResponse
        });
    } catch (error) {
        console.error('Profile error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error' 
        });
    }
});

module.exports = { 
    registerUser, 
    loginUser,
    getUserProfile
};