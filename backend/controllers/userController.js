const asyncHandler = require('express-async-handler');
const User = require('../models/userModel.js');

// ==================== USER PROFILE CONTROLLERS ====================

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    
    if (user) {
        res.json({
            success: true,
            data: {
                _id: user._id,
                username: user.username,
                email: user.email,
                name: user.name,
                role: user.role,
                isActive: user.isActive,
                isApproved: user.isApproved,
                lastLogin: user.lastLogin,
                loginCount: user.loginCount,
                status: user.status // Virtual field
            }
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        const { username, email, name } = req.body;

        // Check duplicate username
        if (username && username !== user.username) {
            const userExists = await User.findOne({ username });
            if (userExists) {
                res.status(400);
                throw new Error('Username already taken');
            }
            user.username = username;
        }

        // Check duplicate email
        if (email && email !== user.email) {
            const emailExists = await User.findOne({ email });
            if (emailExists) {
                res.status(400);
                throw new Error('Email already in use');
            }
            user.email = email;
        }

        user.name = name || user.name;

        const updatedUser = await user.save();

        res.json({
            success: true,
            message: "Profile updated successfully",
            data: {
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                name: updatedUser.name,
                role: updatedUser.role,
                isActive: updatedUser.isActive,
                isApproved: updatedUser.isApproved
            }
        });

    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update user password
// @route   PUT /api/users/change-password
// @access  Private
const updateUserPassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        res.status(400);
        throw new Error('Please provide current and new password');
    }

    if (newPassword.length < 6) {
        res.status(400);
        throw new Error('New password must be at least 6 characters');
    }

    const user = await User.findById(req.user._id);

    if (user && (await user.matchPassword(currentPassword))) {
        user.password = newPassword;
        await user.save();
        
        res.json({ 
            success: true,
            message: 'Password updated successfully' 
        });
    } else {
        res.status(401);
        throw new Error('Invalid current password');
    }
});

// ==================== ADMIN USER MANAGEMENT CONTROLLERS ====================

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, search = '', status = '', role = '' } = req.query;
    
    let filter = {};
    
    // Search filter
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { username: { $regex: search, $options: 'i' } }
        ];
    }
    
    // Status filter
    if (status === 'active') {
        filter.isActive = true;
    } else if (status === 'inactive') {
        filter.isActive = false;
    } else if (status === 'pending') {
        filter.isApproved = false;
        filter.role = 'user';
    }
    
    // Role filter
    if (role && ['admin', 'user'].includes(role)) {
        filter.role = role;
    }

    const users = await User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.json({
        success: true,
        count: users.length,
        total,
        pages: Math.ceil(total / limit),
        currentPage: parseInt(page),
        data: users
    });
});

// @desc    Get pending users (Admin only)
// @route   GET /api/users/pending
// @access  Private/Admin
const getPendingUsers = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    
    const pendingUsers = await User.find({ 
        isApproved: false,
        role: 'user' // Only regular users need approval
    })
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await User.countDocuments({ 
        isApproved: false,
        role: 'user'
    });

    res.json({
        success: true,
        count: pendingUsers.length,
        total,
        pages: Math.ceil(total / limit),
        currentPage: parseInt(page),
        data: pendingUsers
    });
});

// @desc    Delete a user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    // Prevent self-deletion
    if (req.user._id.equals(user._id)) {
        res.status(400);
        throw new Error('Cannot delete your own admin account');
    }

    await user.deleteOne();
    
    res.json({ 
        success: true,
        message: 'User removed successfully',
        data: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });
});

// @desc    Toggle user active status (Admin only)
// @route   PUT /api/users/:id/toggle-status
// @access  Private/Admin
const toggleUserStatus = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    // Prevent self-deactivation
    if (req.user._id.equals(user._id)) {
        res.status(400);
        throw new Error('Cannot deactivate your own account');
    }

    user.isActive = !user.isActive;
    const updatedUser = await user.save();
    
    res.json({ 
        success: true,
        message: `User ${user.username} has been ${updatedUser.isActive ? 'activated' : 'deactivated'}`,
        data: {
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            role: updatedUser.role,
            isActive: updatedUser.isActive,
            isApproved: updatedUser.isApproved
        }
    });
});

// @desc    Approve user account (Admin only)
// @route   PUT /api/users/:id/approve
// @access  Private/Admin
const approveUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    if (user.isApproved) {
        res.status(400);
        throw new Error('User is already approved');
    }

    if (user.role === 'admin') {
        res.status(400);
        throw new Error('Admin users are automatically approved');
    }

    user.isApproved = true;
    user.approvedAt = new Date();
    user.approvedBy = req.user._id;
    
    const updatedUser = await user.save();

    res.json({
        success: true,
        message: 'User approved successfully',
        data: {
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            role: updatedUser.role,
            isActive: updatedUser.isActive,
            isApproved: updatedUser.isApproved,
            approvedAt: updatedUser.approvedAt
        }
    });
});

// @desc    Toggle user approval status (Admin only)
// @route   PUT /api/users/:id/approval
// @access  Private/Admin
const toggleUserApproval = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    // Prevent self-approval change
    if (req.user._id.equals(user._id)) {
        res.status(400);
        throw new Error('Cannot change approval status of your own account');
    }

    // Only regular users can have approval toggled
    if (user.role === 'admin') {
        res.status(400);
        throw new Error('Admin accounts are auto-approved and cannot be changed');
    }

    user.isApproved = !user.isApproved;
    
    if (user.isApproved) {
        user.approvedAt = new Date();
        user.approvedBy = req.user._id;
    } else {
        user.approvedAt = undefined;
        user.approvedBy = undefined;
    }
    
    const updatedUser = await user.save();

    res.json({
        success: true,
        message: `User ${user.username} has been ${updatedUser.isApproved ? 'approved' : 'unapproved'}`,
        data: {
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            role: updatedUser.role,
            isActive: updatedUser.isActive,
            isApproved: updatedUser.isApproved,
            approvedAt: updatedUser.approvedAt
        }
    });
});

// @desc    Update user role (Admin only)
// @route   PUT /api/users/:id/role
// @access  Private/Admin
const updateUserRole = asyncHandler(async (req, res) => {
    const { role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    if (!['admin', 'user'].includes(role)) {
        res.status(400);
        throw new Error('Invalid role. Must be either "admin" or "user"');
    }

    // Prevent self-demotion
    if (req.user._id.equals(user._id) && role !== 'admin') {
        res.status(400);
        throw new Error('Cannot remove your own admin privileges');
    }

    user.role = role;
    
    // Auto-approve admin users
    if (role === 'admin') {
        user.isApproved = true;
        user.approvedAt = new Date();
        user.approvedBy = req.user._id;
    }
    
    const updatedUser = await user.save();

    res.json({
        success: true,
        message: `User role updated to ${role} successfully`,
        data: {
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            role: updatedUser.role,
            isActive: updatedUser.isActive,
            isApproved: updatedUser.isApproved
        }
    });
});

module.exports = {
    getUserProfile,
    updateUserProfile,
    updateUserPassword,
    getUsers,
    deleteUser,
    toggleUserStatus,
    approveUser,
    toggleUserApproval,
    getPendingUsers,
    updateUserRole
};