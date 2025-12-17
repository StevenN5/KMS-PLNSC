const express = require('express');
const router = express.Router();
const User = require('../models/userModel.js');
const { protect, admin } = require('../middleware/authMiddleware.js');

// Get all pending users for approval
router.get('/pending-users', protect, admin, async (req, res) => {
    try {
        const pendingUsers = await User.find({ isApproved: false })
            .select('-password')
            .sort({ createdAt: -1 });
        
        res.json({
            success: true,
            data: pendingUsers,
            count: pendingUsers.length
        });
    } catch (error) {
        console.error('Error fetching pending users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pending users'
        });
    }
});

// Approve user
router.put('/users/:id/approve', protect, admin, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { 
                isApproved: true,
                approvedAt: new Date(),
                approvedBy: req.user.id
            },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User approved successfully',
            data: user
        });
    } catch (error) {
        console.error('Error approving user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to approve user'
        });
    }
});

// Reject user
router.delete('/users/:id/reject', protect, admin, async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User rejected and deleted successfully'
        });
    } catch (error) {
        console.error('Error rejecting user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to reject user'
        });
    }
});

module.exports = router;