const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },

    venue: { type: String, required: true },  // CHANGED

    registrationLink: { type: String },       // ADDED
    maxAttendees: { type: Number },           // ADDED

    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },

    certificateUrl: { type: String },

    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },

    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', EventSchema);
