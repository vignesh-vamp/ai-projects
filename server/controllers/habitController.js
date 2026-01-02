const asyncHandler = require('express-async-handler');
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');

// @desc    Get habits
// @route   GET /api/habits
// @access  Private
const getHabits = asyncHandler(async (req, res) => {
    // Aggregate to get habits with today's completion status
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // We fetch habits and manually check for today's log or use aggregation
    // For simplicity and strict typing, let's fetch habits and populated logs separately or use lean

    const habits = await Habit.find({ userId: req.user.id, isArchived: false }).sort({ createdAt: -1 });

    // For each habit, check if completed today
    // This is N+1 but acceptable for small number of habits (usually < 20 per user)
    // Optimization: Fetch all logs for today for this user

    const todayLogs = await HabitLog.find({
        userId: req.user.id,
        date: {
            $gte: startOfDay,
            $lte: endOfDay
        }
    });

    const habitsWithStatus = habits.map(habit => {
        const isCompletedToday = todayLogs.some(log => log.habitId.toString() === habit._id.toString());
        return {
            ...habit._doc,
            completedToday: isCompletedToday
        };
    });

    res.status(200).json(habitsWithStatus);
});

// @desc    Set habit
// @route   POST /api/habits
// @access  Private
const setHabit = asyncHandler(async (req, res) => {
    if (!req.body.name) {
        res.status(400);
        throw new Error('Please add a text field');
    }

    const habit = await Habit.create({
        userId: req.user.id,
        name: req.body.name,
        emoji: req.body.emoji,
        frequency: req.body.frequency,
        reminderTime: req.body.reminderTime,
    });

    res.status(200).json(habit);
});

// @desc    Update habit
// @route   PUT /api/habits/:id
// @access  Private
const updateHabit = asyncHandler(async (req, res) => {
    const habit = await Habit.findById(req.params.id);

    if (!habit) {
        res.status(400);
        throw new Error('Habit not found');
    }

    // Check for user
    if (!req.user) {
        res.status(401);
        throw new Error('User not found');
    }

    // Make sure the logged in user matches the habit user
    if (habit.userId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    const updatedHabit = await Habit.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedHabit);
});

// @desc    Delete habit
// @route   DELETE /api/habits/:id
// @access  Private
const deleteHabit = asyncHandler(async (req, res) => {
    const habit = await Habit.findById(req.params.id);

    if (!habit) {
        res.status(400);
        throw new Error('Habit not found');
    }

    if (habit.userId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    // Instead of remove(), use deleteOne() or findByIdAndDelete
    await habit.deleteOne();

    // Also remove all logs? Maybe keep for stats? Let's remove for privacy.
    await HabitLog.deleteMany({ habitId: habit._id });

    res.status(200).json({ id: req.params.id });
});

// @desc    Toggle habit completion
// @route   POST /api/habits/:id/toggle
// @access  Private
const toggleHabit = asyncHandler(async (req, res) => {
    const habit = await Habit.findById(req.params.id);
    const { date } = req.body;

    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0); // Normalize to midnight

    if (!habit) {
        res.status(404);
        throw new Error('Habit not found');
    }

    if (habit.userId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    // Check if log exists
    const existingLog = await HabitLog.findOne({
        habitId: habit._id,
        date: targetDate
    });

    if (existingLog) {
        // Untoggle (Remove completion)
        await existingLog.deleteOne();

        // Recalculate streak logic (simplified for untoggle: just decrement or re-verify)
        // Proper way: Recalculate from scratch or find previous gap.
        // For MVP: We will trigger a full streak recalculation for this habit
        await recalculateStreak(habit);

        res.status(200).json({ message: 'Habit unmarked' });
    } else {
        // Toggle (Add completion)
        await HabitLog.create({
            habitId: habit._id,
            userId: req.user.id,
            date: targetDate,
            status: 'completed'
        });

        // Update streak
        await updateStreakAfterCompletion(habit, targetDate);

        res.status(200).json({ message: 'Habit marked as completed' });
    }
});

// Helper: Update Streak After Completion
// If we complete today, we check yesterday.
// If yesterday completed, streak + 1.
// If not, streak = 1 (if today is the start of new streak).
// BUT: We might be toggling a past date.
// Safest robust approach: Fetch all logs sorted by date and calculate.
const recalculateStreak = async (habit) => {
    const logs = await HabitLog.find({ habitId: habit._id, status: 'completed' })
        .sort({ date: -1 }); // Newest first

    let currentStreak = 0;
    let bestStreak = 0; // We might not want to reset best streak if we just broke current, but we need to re-verify if we deleted a historical log that formed the best streak.

    // To avoid recheck all history for best streak (expensive), we usually only update current. 
    // However, removing a log might change best streak if that log was part of it.
    // For scalable solution: We iterate.

    if (logs.length === 0) {
        habit.streak = 0;
        // bestStreak remains? Or reset? Usually keeps historical best.
        await habit.save();
        return;
    }

    // Calculate Current Streak
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Check if most recent log is today or yesterday
    const lastLogDate = new Date(logs[0].date);

    // If last log is older than yesterday, streak is 0 logic?
    // Wait, if I completed today, streak is at least 1.
    // If I completed yesterday, streak is preserved.

    // Let's iterate from most recent log
    // If most recent is today or yesterday, we count backwards.
    // If most recent is older, current streak is 0. NOT TRUE if we are just looking at logs.
    // Current Streak Definition: Consecutive days ending Today or Yesterday.

    let tempStreak = 0;
    let expectedDate = new Date(logs[0].date); // Start with the latest log date

    // Validate if the chain is "current"
    const diffInDays = (today - expectedDate) / (1000 * 60 * 60 * 24);

    if (diffInDays <= 1) { // 0 (today) or 1 (yesterday)
        // The chain is alive

        for (let i = 0; i < logs.length; i++) {
            const logDate = new Date(logs[i].date);

            // If it matches expected date
            if (logDate.getTime() === expectedDate.getTime()) {
                tempStreak++;
                // Set next expected to previous day
                expectedDate.setDate(expectedDate.getDate() - 1);
            } else {
                // Gap found
                break;
            }
        }
        habit.streak = tempStreak;
    } else {
        habit.streak = 0;
    }

    // Recalculate Best Streak (Iterate all logs)
    // This is O(N), might be heavy for accumulated 10 years of data.
    // Optimization: Store bestStreak in DB and only checking if we are extending it or if we deleted a log.
    // If adding a log, max(oldBest, newCurrent). 
    // If removing, we might need full scan.
    // Let's do full scan for robustness now.

    let maxStreak = 0;
    let runningStreak = 0;
    let prevDate = null;

    // Sort ascending for best streak calc
    const ascendingLogs = [...logs].reverse();

    for (let log of ascendingLogs) {
        const currentDate = new Date(log.date);
        if (!prevDate) {
            runningStreak = 1;
        } else {
            const dayDiff = (currentDate - prevDate) / (1000 * 60 * 60 * 24);
            if (dayDiff === 1) {
                runningStreak++;
            } else if (dayDiff === 0) {
                // duplicate (shouldn't happen due to unique index)
            } else {
                runningStreak = 1;
            }
        }
        if (runningStreak > maxStreak) maxStreak = runningStreak;
        prevDate = currentDate;
    }

    habit.bestStreak = maxStreak;

    await habit.save();
};

const updateStreakAfterCompletion = async (habit, date) => {
    // Optimized: Just trigger the full recalculation for correctness
    await recalculateStreak(habit);
};

module.exports = {
    getHabits,
    setHabit,
    updateHabit,
    deleteHabit,
    toggleHabit
};
