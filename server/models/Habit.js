const mongoose = require('mongoose');

const habitSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: [true, 'Please add a habit name']
    },
    emoji: {
        type: String, // e.g., '💧'
    },
    frequency: {
        type: String,
        enum: ['daily'],
        default: 'daily'
    },
    reminderTime: {
        type: String, // "HH:MM" 24h format
        default: null
    },
    streak: {
        type: Number,
        default: 0
    },
    bestStreak: {
        type: Number,
        default: 0
    },
    isArchived: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Habit', habitSchema);
