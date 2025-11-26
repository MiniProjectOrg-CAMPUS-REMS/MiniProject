const express = require('express');
const router = express.Router();
const Paper = require('../models/Paper');
const Notification = require('../models/Notification');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// GET /pending-papers - Admin and Faculty
router.get('/pending-papers', authMiddleware, async (req, res) => {
    try {
        const User = require('../models/User');
        const user = await User.findById(req.user.id);

        let query = { status: 'pending' };

        // Faculty can only see papers from their department
        if (user.role === 'faculty') {
            query.departmentId = user.departmentId;
        } else if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const papers = await Paper.find(query)
            .populate('submittedBy', 'fullName email')
            .populate('departmentId', 'name')
            .sort({ createdAt: -1 });
        res.json(papers);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /approve-paper/:id - Admin and Faculty
router.patch('/approve-paper/:id', authMiddleware, async (req, res) => {
    try {
        const User = require('../models/User');
        const user = await User.findById(req.user.id);

        const paper = await Paper.findById(req.params.id).populate('departmentId');
        if (!paper) {
            return res.status(404).json({ message: 'Paper not found' });
        }

        // Faculty can only approve papers from their department
        if (user.role === 'faculty') {
            if (!paper.departmentId || paper.departmentId._id.toString() !== user.departmentId.toString()) {
                return res.status(403).json({ message: 'You can only approve papers from your department' });
            }
        } else if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        paper.status = 'approved';
        await paper.save();

        // Create Notification
        const notification = new Notification({
            userId: paper.submittedBy,
            type: 'paper_status',
            title: 'Paper Approved',
            body: `Your paper "${paper.title}" has been approved.`,
        });
        await notification.save();

        res.json({ message: 'Paper approved', paper });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /reject-paper/:id - Admin and Faculty
router.patch('/reject-paper/:id', authMiddleware, async (req, res) => {
    try {
        const User = require('../models/User');
        const user = await User.findById(req.user.id);

        const paper = await Paper.findById(req.params.id).populate('departmentId');
        if (!paper) {
            return res.status(404).json({ message: 'Paper not found' });
        }

        // Faculty can only reject papers from their department
        if (user.role === 'faculty') {
            if (!paper.departmentId || paper.departmentId._id.toString() !== user.departmentId.toString()) {
                return res.status(403).json({ message: 'You can only reject papers from your department' });
            }
        } else if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        paper.status = 'rejected';
        await paper.save();

        // Create Notification
        const notification = new Notification({
            userId: paper.submittedBy,
            type: 'paper_status',
            title: 'Paper Rejected',
            body: `Your paper "${paper.title}" has been rejected.`,
        });
        await notification.save();

        res.json({ message: 'Paper rejected', paper });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
