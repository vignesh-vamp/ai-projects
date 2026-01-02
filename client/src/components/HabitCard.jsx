import { motion } from 'framer-motion';
import { FiCheck, FiTrash2, FiActivity } from 'react-icons/fi';
import { HiFire } from 'react-icons/hi';
import clsx from 'clsx';
import { format } from 'date-fns';

export default function HabitCard({ habit, onToggle, onDelete }) {
    const isCompleted = habit.completedToday;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={clsx(
                "relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 group",
                isCompleted
                    ? "bg-indigo-50/50 border-indigo-200 dark:bg-indigo-900/10 dark:border-indigo-800"
                    : "bg-white border-gray-100 dark:bg-slate-800 dark:border-slate-700 hover:shadow-lg hover:border-indigo-100 dark:hover:border-indigo-900"
            )}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className={clsx(
                        "w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all duration-500",
                        isCompleted ? "bg-indigo-500 text-white shadow-lg shadow-indigo-200 dark:shadow-none" : "bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-400"
                    )}>
                        {habit.emoji || '✨'}
                    </div>

                    <div>
                        <h3 className={clsx(
                            "font-bold text-lg transition-colors",
                            isCompleted ? "text-indigo-900 dark:text-indigo-100" : "text-gray-800 dark:text-gray-100"
                        )}>
                            {habit.name}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1 text-orange-500 font-medium">
                                <HiFire className="w-4 h-4" /> {habit.streak} Day Streak
                            </span>
                            {habit.reminderTime && (
                                <span className="text-xs bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                                    ⏰ {habit.reminderTime}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onToggle(habit._id)}
                        className={clsx(
                            "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-2",
                            isCompleted
                                ? "bg-indigo-500 border-indigo-500 text-white scale-110 shadow-md"
                                : "border-gray-200 hover:border-indigo-400 text-transparent hover:text-indigo-200 dark:border-slate-600"
                        )}
                    >
                        <FiCheck className="w-6 h-6 stroke-current stroke-[3]" />
                    </button>

                    <button
                        onClick={() => onDelete(habit._id)}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                        <FiTrash2 className="w-4 h-4 ml-2" />
                    </button>
                </div>
            </div>

            {/* ProgressBar (Visual Flair) */}
            {/* <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-100 dark:bg-slate-700">
         <div 
           className="h-full bg-indigo-500 transition-all duration-1000" 
           style={{ width: `${Math.min(habit.streak * 5, 100)}%` }} 
         /> 
      </div> */}
        </motion.div>
    );
}
