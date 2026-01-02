import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import HabitCard from '../components/HabitCard';
import AddHabitModal from '../components/AddHabitModal';
import { FiPlus, FiCalendar, FiTrendingUp } from 'react-icons/fi';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

export default function Dashboard() {
    const { user } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [todayCompleted, setTodayCompleted] = useState(0);

    useEffect(() => {
        fetchHabits();
    }, []);

    const fetchHabits = async () => {
        try {
            const { data } = await api.get('/habits');
            setHabits(data);
            calculateStats(data);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load habits');
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const completed = data.filter(h => h.completedToday).length;
        setTodayCompleted(completed);
    };

    const handleToggle = async (id) => {
        const habitIndex = habits.findIndex(h => h._id === id);
        const habit = habits[habitIndex];
        if (!habit) return;

        // Optimistic Update
        const newStatus = !habit.completedToday;
        const optimisticHabits = [...habits];
        optimisticHabits[habitIndex] = {
            ...habit,
            completedToday: newStatus,
            streak: newStatus ? habit.streak + 1 : Math.max(0, habit.streak - 1) // Approximation, real streak from server
        };

        setHabits(optimisticHabits);
        calculateStats(optimisticHabits);

        if (newStatus) {
            // Trigger Confetti
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }

        try {
            await api.post(`/habits/${id}/toggle`);
            // Re-fetch to get accurate streak data from server (robustness)
            const { data } = await api.get('/habits');
            setHabits(data);
            calculateStats(data);
        } catch (error) {
            // Revert on error
            toast.error('Something went wrong');
            setHabits(habits); // Revert to old state
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this habit?')) return;
        try {
            await api.delete(`/habits/${id}`);
            const newHabits = habits.filter(h => h._id !== id);
            setHabits(newHabits);
            calculateStats(newHabits);
            toast.success('Habit deleted');
        } catch (error) {
            toast.error('Failed to delete');
        }
    };

    const handleHabitAdded = (newHabit) => {
        // Add new habit to list
        const newHabits = [newHabit, ...habits];
        setHabits(newHabits);
        calculateStats(newHabits);
    };

    if (loading) return <div className="p-10 text-center">Loading your habits...</div>;

    const completionRate = habits.length > 0 ? Math.round((todayCompleted / habits.length) * 100) : 0;

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Hello, {user?.name?.split(' ')[0] || 'User'}! 👋
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        You've completed {todayCompleted} out of {habits.length} habits today.
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                    <FiPlus className="w-5 h-5" /> New Habit
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <FiTrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-indigo-100 text-sm font-medium">Daily Progress</p>
                            <h3 className="text-2xl font-bold">{completionRate}%</h3>
                        </div>
                    </div>
                </div>

                <div className="card flex items-center gap-4">
                    <div className="p-3 bg-orange-100 text-orange-600 rounded-xl dark:bg-orange-900/20 dark:text-orange-400">
                        <FiCalendar className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Active Habits</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{habits.length}</h3>
                    </div>
                </div>

                {/* Placeholder for future Stat */}
                <div className="card flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Current Focus</p>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Consistency</h3>
                    </div>
                    <div className="text-4xl">🎯</div>
                </div>
            </div>

            {/* Habits Grid */}
            <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Your Habits</h2>

                {habits.length === 0 ? (
                    <div className="text-center py-20 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-slate-700">
                        <p className="text-gray-500 mb-4">No habits found. Start your journey today!</p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-indigo-600 font-medium hover:underline"
                        >
                            Create your first habit
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {habits.map(habit => (
                            <HabitCard
                                key={habit._id}
                                habit={habit}
                                onToggle={handleToggle}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </div>

            <AddHabitModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onHabitAdded={handleHabitAdded}
            />
        </div>
    );
}
