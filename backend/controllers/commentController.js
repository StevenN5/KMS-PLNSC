const Comment = require('../models/commentModel.js');

// @desc    Get comments for a document
// @route   GET /api/comments/document/:documentId
const getCommentsForDocument = async (req, res) => {
    try {
        console.log('Fetching comments for document:', req.params.documentId);
        
        const comments = await Comment.find({ document: req.params.documentId })
            .populate('author', 'username')
            .sort({ createdAt: -1 });

        console.log('Comments found:', comments.length);
        
        res.json({
            success: true,
            data: comments,
            count: comments.length
        });
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error fetching comments' 
        });
    }
};

// @desc    Add a new comment
// @route   POST /api/comments
const addComment = async (req, res) => {
    try {
        const { documentId, content } = req.body;
        
        console.log('Adding comment:', { documentId, content, user: req.user._id });

        if (!content || !content.trim()) {
            return res.status(400).json({ 
                success: false,
                message: 'Comment content is required' 
            });
        }

        if (!documentId) {
            return res.status(400).json({ 
                success: false,
                message: 'Document ID is required' 
            });
        }

        const comment = new Comment({
            content: content.trim(),
            author: req.user._id,
            document: documentId,
        });
        
        const createdComment = await comment.save();
        const populatedComment = await Comment.findById(createdComment._id)
            .populate('author', 'username');
            
        res.status(201).json({
            success: true,
            data: populatedComment,
            message: 'Comment added successfully'
        });
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error adding comment' 
        });
    }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);
        
        if (!comment) {
            return res.status(404).json({ 
                success: false,
                message: 'Comment not found' 
            });
        }

        // Check if user is the author or admin
        if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ 
                success: false,
                message: 'Not authorized to delete this comment' 
            });
        }

        await Comment.findByIdAndDelete(req.params.commentId);
        res.json({ 
            success: true,
            message: 'Comment deleted successfully' 
        });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error deleting comment' 
        });
    }
};

module.exports = { 
    getCommentsForDocument, 
    addComment, 
    deleteComment 
};