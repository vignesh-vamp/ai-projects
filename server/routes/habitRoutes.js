const express = require('express');
const router = express.Router();
const {
    getHabits,
    setHabit,
    updateHabit,
    deleteHabit,
    toggleHabit
} = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getHabits).post(protect, setHabit);
router.route('/:id').put(protect, updateHabit).delete(protect, deleteHabit);
router.route('/:id/toggle').post(protect, toggleHabit);

module.exports = router;
