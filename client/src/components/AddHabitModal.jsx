import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AddHabitModal({ isOpen, onClose, onHabitAdded }) {
    const [name, setName] = useState('');
    const [emoji, setEmoji] = useState('💪');
    const [reminderTime, setReminderTime] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/habits', { name, emoji, reminderTime });
            onHabitAdded(data);
            setName('');
            setEmoji('💪');
            setReminderTime('');
            onClose();
            toast.success('Habit created!');
        } catch (error) {
            toast.error('Failed to create habit');
        }
    };

    const emojis = ['💪', '💧', '📚', '🧘', '🏃', '💤', '🥗', '💻', '🎨', '🎸'];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 z-10"
                    >
                        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                            <FiX className="w-6 h-6" />
                        </button>

                        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">New Habit</h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Habit Name</label>
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="e.g., Drink Water"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="input-field"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Icon</label>
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                    {emojis.map(e => (
                                        <button
                                            key={e}
                                            type="button"
                                            onClick={() => setEmoji(e)}
                                            className={clsx(
                                                "w-10 h-10 rounded-lg text-xl flex-shrink-0 flex items-center justify-center border transition-all",
                                                emoji === e ? "bg-indigo-100 border-indigo-500 dark:bg-indigo-900 dark:border-indigo-400" : "border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700"
                                            )}
                                        >
                                            {e}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Daily Reminder (Optional)</label>
                                <input
                                    type="time"
                                    value={reminderTime}
                                    onChange={(e) => setReminderTime(e.target.value)}
                                    className="input-field"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                >
                                    Create Habit
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

// Needed to import clsx here for the buttons logic above to work
import clsx from 'clsx';
