const asyncHandler = require('express-async-handler');
const HabitLog = require('../models/HabitLog');
const Habit = require('../models/Habit');

// @desc    Get Analytics Summary
// @route   GET /api/analytics/summary
// @access  Private
const getAnalyticsSummary = asyncHandler(async (req, res) => {

    // 1. Calculate Total Completed (All time)
    const totalCompleted = await HabitLog.countDocuments({ userId: req.user.id, status: 'completed' });

    // 2. Calculate Best Day of Week
    const bestDayAggregation = await HabitLog.aggregate([
        { $match: { userId: req.user._id, status: 'completed' } },
        {
            $group: {
                _id: { $dayOfWeek: "$date" }, // 1 (Sun) - 7 (Sat)
                count: { $sum: 1 }
            }
        },
        { $sort: { count: -1 } },
        { $limit: 1 }
    ]);

    const days = ['Unk', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bestDayRaw = bestDayAggregation.length > 0 ? bestDayAggregation[0]._id : 0;
    const bestDay = days[bestDayRaw];

    // 3. Last 7 Days Completion Rate
    // Denominator: Active Habits Count * 7.
    // Numerator: Logs in last 7 days.
    // Note: This is an approximation if habits were archived/created recently.

    const activeHabitsCount = await Habit.countDocuments({ userId: req.user.id, isArchived: false });
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const weeklyLogs = await HabitLog.countDocuments({
        userId: req.user.id,
        date: { $gte: startOfWeek },
        status: 'completed'
    });

    // Prevent division by zero
    const possibleCompletions = (activeHabitsCount * 7) || 1;
    const weeklyCompletionRate = Math.round((weeklyLogs / possibleCompletions) * 100);

    res.status(200).json({
        totalCompleted,
        bestDay,
        weeklyCompletionRate,
        activeHabits: activeHabitsCount
    });
});

module.exports = {
    getAnalyticsSummary
};
