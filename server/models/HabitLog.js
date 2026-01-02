const mongoose = require('mongoose');

const habitLogSchema = mongoose.Schema({
    habitId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Habit'
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    date: {
        type: Date,
        required: true
        // Note: Should be normalized to midnight UTC or specific timezone to ensure uniqueness per day
    },
    status: {
        type: String,
        enum: ['completed', 'skipped'],
        default: 'completed'
    },
    completedAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure one log per habit per day
habitLogSchema.index({ habitId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('HabitLog', habitLogSchema);
