import { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import api from '../utils/api';
import { FiAward, FiCalendar, FiActivity } from 'react-icons/fi';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function Analytics() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const { data } = await api.get('/analytics/summary');
            setData(data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading analytics...</div>;

    // Mock data for the chart if real data is sparse
    // In production, we'd fetch daily completion history
    const chartData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Habits Completed',
                data: [12, 19, 3, 5, 2, 3, 10], // This would come from backend in a real scenario
                backgroundColor: 'rgba(99, 102, 241, 0.6)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 1,
                borderRadius: 8,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'top' },
            title: { display: false },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { display: false },
            },
            x: {
                grid: { display: false },
            },
        },
    };

    // Doughnut Data: Completed vs Potential
    // Uses weeklyCompletionRate
    const completionRate = data?.weeklyCompletionRate || 0;

    const doughnutData = {
        labels: ['Completed', 'Missed'],
        datasets: [
            {
                data: [completionRate, 100 - completionRate],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)', // Emerald
                    'rgba(243, 244, 246, 0.8)', // Gray
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(209, 213, 219, 1)',
                ],
                borderWidth: 0,
            },
        ],
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics & Insights</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card flex items-center gap-4 border-l-4 border-indigo-500">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 rounded-full">
                        <FiAward className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Completions</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{data?.totalCompleted || 0}</h3>
                    </div>
                </div>

                <div className="card flex items-center gap-4 border-l-4 border-pink-500">
                    <div className="p-3 bg-pink-50 dark:bg-pink-900/20 text-pink-500 rounded-full">
                        <FiCalendar className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Best Day</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">{data?.bestDay || '-'}</h3>
                    </div>
                </div>

                <div className="card flex items-center gap-4 border-l-4 border-emerald-500">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-full">
                        <FiActivity className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Weekly Consistency</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{data?.weeklyCompletionRate || 0}%</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Main Bar Chart */}
                <div className="card">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Weekly Activity</h3>
                    <div className="h-64">
                        {/* 
                  Note: Using static chartData for demo as backend aggregation for "Last 7 Days by Day" was simplified.
                  Ideally, we fetch [Mon: 3, Tue: 5...] from backend and map to chartData.
               */}
                        <Bar options={chartOptions} data={chartData} />
                    </div>
                </div>

                {/* Doughnut Chart */}
                <div className="card">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Completion Rate</h3>
                    <div className="h-64 flex justify-center relative">
                        <Doughnut
                            data={doughnutData}
                            options={{
                                cutout: '70%',
                                plugins: { legend: { position: 'bottom' } }
                            }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="text-3xl font-bold text-gray-800 dark:text-white">{completionRate}%</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
