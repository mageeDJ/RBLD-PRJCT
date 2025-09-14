import React, { useState, useEffect, useRef } from 'react';

// --- HELPER HOOK FOR LOCALSTORAGE (MODIFIED FOR MULTI-USER) ---
function useStickyState(defaultValue, key, userId) {
    const [value, setValue] = useState(() => {
        // We now generate a unique key for each user
        const storageKey = userId ? `user-${userId}-${key}` : key;
        const stickyValue = window.localStorage.getItem(storageKey);
        return stickyValue !== null
            ? JSON.parse(stickyValue)
            : defaultValue;
    });

    useEffect(() => {
        // Re-read from localStorage if the user changes
        const storageKey = userId ? `user-${userId}-${key}` : key;
        const stickyValue = window.localStorage.getItem(storageKey);
        setValue(stickyValue !== null ? JSON.parse(stickyValue) : defaultValue);
    }, [userId, key]);


    useEffect(() => {
        // Only write to localStorage if a user is selected
        if (userId) {
            const storageKey = `user-${userId}-${key}`;
            window.localStorage.setItem(storageKey, JSON.stringify(value));
        }
    }, [key, value, userId]);

    return [value, setValue];
}

// --- UI COMPONENTS ---

const MessageBox = ({ message, show }) => {
    if (!show) return null;
    return (
        <div className="fixed inset-x-0 bottom-4 w-fit mx-auto px-6 py-3 bg-red-600 text-white rounded-lg shadow-xl transition-opacity duration-300">
            <div className="flex items-center">
                <i className="fas fa-exclamation-triangle mr-2"></i>
                <span>{message}</span>
            </div>
        </div>
    );
};

const ProfileSwitcher = ({ users, onSelectUser, onAddUser, onShowMessage }) => {
    const [newUserName, setNewUserName] = useState('');

    const handleAddUser = () => {
        if (!newUserName.trim()) {
            onShowMessage('Please enter a name for the new profile.');
            return;
        }
        onAddUser(newUserName);
        setNewUserName('');
    };
    
    return (
         <div className="w-full max-w-md mx-auto">
             <div className="card text-center">
                 <h2 className="text-3xl font-bold mb-6 text-white">Select Profile</h2>
                 <div className="space-y-3 mb-8">
                     {users.map(user => (
                         <button key={user.id} onClick={() => onSelectUser(user)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg text-lg transition-all">
                             {user.name}
                         </button>
                     ))}
                 </div>
                 <h3 className="text-xl font-bold mb-4 text-white">Create New Profile</h3>
                 <div className="flex gap-4">
                     <input
                         type="text"
                         placeholder="Enter name..."
                         value={newUserName}
                         onChange={(e) => setNewUserName(e.target.value)}
                         className="flex-grow"
                     />
                     <button onClick={handleAddUser} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg">Create</button>
                 </div>
             </div>
         </div>
    );
};


const TabBar = ({ activeTab, setActiveTab }) => {
    const tabs = [
        { id: 'dashboard', icon: 'fas fa-home', label: 'Dashboard' },
        { id: 'food', icon: 'fas fa-utensils', label: 'Food' },
        { id: 'workouts', icon: 'fas fa-dumbbell', label: 'Workouts' },
        { id: 'targets', icon: 'fas fa-bullseye', label: 'Targets' },
    ];

    return (
        <div className="card mb-8">
            <div className="flex justify-around items-center p-2">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex flex-col items-center justify-center w-full p-2 rounded-lg transition-colors duration-200 ease-in-out ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
                    >
                        <i className={`${tab.icon} text-xl md:text-2xl mb-1`}></i>
                        <span className="text-xs font-bold">{tab.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

const Calendar = ({ dailyLogs, onDateSelect }) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return date;
    });

    return (
        <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-white">Workout Calendar</h2>
            <div id="calendar" className="grid grid-cols-7 gap-1 text-center text-sm md:text-base">
                {days.map((date, i) => {
                    const dateString = date.toISOString().split('T')[0];
                    const hasLogs = dailyLogs[dateString] && (dailyLogs[dateString].foods.length > 0 || dailyLogs[dateString].workouts.length > 0);
                    const isToday = i === 0;

                    return (
                        <div
                            key={dateString}
                            className={`flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all duration-200 ease-in-out hover:bg-gray-700 relative rounded-lg p-2 ${isToday ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'}`}
                            onClick={() => onDateSelect(dateString)}
                        >
                            <div className="text-xs font-bold">{dayNames[date.getDay()]}</div>
                            <div className="text-lg font-bold">{date.getDate()}</div>
                            {hasLogs && <span className="absolute top-1 right-1 h-2 w-2 bg-blue-500 rounded-full"></span>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const ProgressCircle = ({ percentage, label, targetValue }) => (
    <div className="flex flex-col items-center justify-center p-4">
        <div className="relative w-20 h-20">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle className="text-gray-700" strokeWidth="10" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
                <circle
                    className="text-blue-600"
                    strokeWidth="10"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="40"
                    cx="50"
                    cy="50"
                    style={{
                        strokeDasharray: 251.2,
                        strokeDashoffset: 251.2 * (1 - Math.min(100, percentage) / 100),
                        transform: 'rotate(-90deg)',
                        transformOrigin: '50% 50%',
                        transition: 'stroke-dashoffset 0.5s ease-in-out'
                    }}
                />
            </svg>
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-lg font-bold text-white">
                {Math.round(percentage)}%
            </span>
        </div>
        <div className="text-sm font-medium text-gray-400 mt-2">{label}</div>
        <span className="text-sm font-medium text-white">{targetValue}</span>
    </div>
);

const DailySummary = ({ dailyLogs, targets }) => {
    const today = new Date().toISOString().split('T')[0];
    const todaysFoods = dailyLogs[today]?.foods || [];
    const todaysWorkouts = dailyLogs[today]?.workouts || [];

    const foodTotals = todaysFoods.reduce((acc, food) => {
        acc.calories += food.calories;
        acc.protein += food.protein;
        acc.carbs += food.carbs;
        acc.fats += food.fats;
        return acc;
    }, { calories: 0, protein: 0, carbs: 0, fats: 0 });

    const workoutCalories = todaysWorkouts.reduce((acc, workout) => acc + (workout.calories || 0), 0);
    const netCalories = foodTotals.calories - workoutCalories;

    const getPercentage = (total, target) => (target > 0 ? (total / target) * 100 : 0);

    return (
        <div className="card p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-4 text-white">Daily Summary</h2>
            {/* Calorie Summary */}
            <div className="grid grid-cols-3 gap-4 text-center mb-8">
                <div className="p-4 bg-gray-800 rounded-lg"><div className="text-3xl font-bold text-gray-100">{foodTotals.calories}</div><div className="text-sm font-medium text-gray-400">Consumed</div></div>
                <div className="p-4 bg-gray-800 rounded-lg"><div className="text-3xl font-bold text-red-500">{workoutCalories}</div><div className="text-sm font-medium text-gray-400">Burned</div></div>
                <div className="p-4 bg-gray-800 rounded-lg"><div className="text-3xl font-bold text-green-500">{netCalories}</div><div className="text-sm font-medium text-gray-400">Net</div></div>
            </div>

            {/* Macro & Target Summary */}
            <h3 className="text-xl font-bold mb-4 text-white">Targets & Progress</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <ProgressCircle percentage={getPercentage(foodTotals.calories, targets.calories)} label="Calories Target" targetValue={targets.calories} />
                <ProgressCircle percentage={getPercentage(foodTotals.protein, targets.protein)} label="Protein Target" targetValue={targets.protein} />
                <ProgressCircle percentage={getPercentage(foodTotals.carbs, targets.carbs)} label="Carbs Target" targetValue={targets.carbs} />
                <ProgressCircle percentage={getPercentage(foodTotals.fats, targets.fats)} label="Fats Target" targetValue={targets.fats} />
            </div>

            <h3 className="text-xl font-bold mt-8 mb-4 text-white">Today's Active Workouts</h3>
            <div className="space-y-2">
                {todaysWorkouts.length > 0 ? (
                    todaysWorkouts.map((workout, index) => (
                        <div key={index} className="p-3 bg-gray-800 rounded-lg flex justify-between items-center">
                            <p className="font-bold text-gray-100">{workout.name}</p>
                            <p className="text-sm text-gray-300">{workout.time ? `${workout.time} mins / ` : ''}{workout.calories} kcal</p>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 text-center">No workouts logged yet today.</p>
                )}
            </div>
        </div>
    );
};

const SetTargets = ({ targets, onSave, onShowMessage }) => {
    const [localTargets, setLocalTargets] = useState(targets);

    useEffect(() => {
        setLocalTargets(targets);
    }, [targets]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setLocalTargets(prev => ({ ...prev, [id]: parseInt(value) || 0 }));
    };

    const handleSave = () => {
        onSave(localTargets);
        onShowMessage('User targets saved!');
    };

    return (
        <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-white">Set User Targets</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <input type="number" id="calories" placeholder="Target Calories" value={localTargets.calories || ''} onChange={handleChange} />
                <input type="number" id="protein" placeholder="Target Protein (g)" value={localTargets.protein || ''} onChange={handleChange} />
                <input type="number" id="carbs" placeholder="Target Carbs (g)" value={localTargets.carbs || ''} onChange={handleChange} />
                <input type="number" id="fats" placeholder="Target Fats (g)" value={localTargets.fats || ''} onChange={handleChange} />
                <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out col-span-1 md:col-span-2 lg:col-span-4">
                    <i className="fas fa-bullseye mr-2"></i>Save Targets
                </button>
            </div>
        </div>
    );
};

const FoodLibrary = ({ foods, onAddFood, onLogFood, onDeleteFood, onShowMessage }) => {
    const [newFood, setNewFood] = useState({ name: '', calories: '', protein: '', carbs: '', fats: '' });

    const handleChange = (e) => {
        const { id, value } = e.target;
        setNewFood(prev => ({ ...prev, [id]: value }));
    };

    const handleAdd = () => {
        if (!newFood.name) {
            onShowMessage('Please enter a food name.');
            return;
        }
        onAddFood({
            id: Date.now(),
            ...newFood,
            calories: parseInt(newFood.calories) || 0,
            protein: parseInt(newFood.protein) || 0,
            carbs: parseInt(newFood.carbs) || 0,
            fats: parseInt(newFood.fats) || 0,
        });
        setNewFood({ name: '', calories: '', protein: '', carbs: '', fats: '' });
    };
    
    const handleQuickLog = (food) => {
        onLogFood(food);
        onShowMessage(`Logged "${food.name}"`);
    }

    return (
        <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-white">Food Library</h2>
            <div className="space-y-4 mb-6 p-4 border border-gray-700 rounded-lg">
                <h3 className="text-xl font-bold text-white">Add New Food</h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="text" id="name" placeholder="Food Name" value={newFood.name} onChange={handleChange} />
                    <input type="number" id="calories" placeholder="Calories" value={newFood.calories} onChange={handleChange} />
                    <input type="number" id="protein" placeholder="Protein (g)" value={newFood.protein} onChange={handleChange} />
                    <input type="number" id="carbs" placeholder="Carbs (g)" className="w-full" value={newFood.carbs} onChange={handleChange} />
                    <input type="number" id="fats" placeholder="Fats (g)" value={newFood.fats} onChange={handleChange} />
                    <button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">Add Food</button>
                </div>
            </div>

            <div className="space-y-3">
                {foods.length > 0 ? (
                    foods.map(food => (
                        <div key={food.id} className="p-4 bg-gray-800 rounded-lg">
                            <div className="flex justify-between items-center">
                                <p className="font-bold text-gray-100">{food.name}</p>
                                <div className="flex gap-2">
                                    <button onClick={() => handleQuickLog(food)} className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded-lg text-sm">Log</button>
                                    <button onClick={() => onDeleteFood(food.id)} className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded-lg text-sm"><i className="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">
                                {food.calories}kcal | P: {food.protein}g | C: {food.carbs}g | F: {food.fats}g
                            </p>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 text-center">Your food library is empty. Add a food to get started.</p>
                )}
            </div>
        </div>
    );
};

const WorkoutLibrary = ({ workouts, onAddWorkout, onLogWorkout, onDeleteWorkout, onShowMessage }) => {
    const [newWorkoutName, setNewWorkoutName] = useState('');
    const [logData, setLogData] = useState(null); // Holds workout to be logged {id, name}

    const handleAdd = () => {
        if (!newWorkoutName) {
            onShowMessage('Please enter a workout name.');
            return;
        }
        onAddWorkout(newWorkoutName);
        setNewWorkoutName('');
    };

    const handleQuickLog = () => {
        if (logData.time === '' || logData.calories === '') {
            onShowMessage('Please enter time and calories.');
            return;
        }
        onLogWorkout({
            name: logData.name,
            time: parseInt(logData.time) || 0,
            calories: parseInt(logData.calories) || 0,
        });
        setLogData(null); // Close the modal
        onShowMessage(`Logged "${logData.name}"`);
    };

    return (
        <>
            <div className="card">
                <h2 className="text-2xl font-bold mb-4 text-white">Workout Library</h2>
                <div className="flex gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Add new workout..."
                        value={newWorkoutName}
                        onChange={(e) => setNewWorkoutName(e.target.value)}
                    />
                    <button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">Add</button>
                </div>

                <div className="space-y-3">
                    {workouts.length > 0 ? (
                        workouts.map(workout => (
                            <div key={workout.id} className="p-4 bg-gray-800 rounded-lg flex justify-between items-center">
                                <p className="font-bold text-gray-100">{workout.name}</p>
                                <div className="flex gap-2">
                                    <button onClick={() => setLogData({ ...workout, time: '', calories: ''})} className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded-lg text-sm">Log</button>
                                    <button onClick={() => onDeleteWorkout(workout.id)} className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded-lg text-sm"><i className="fas fa-trash"></i></button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500 text-center">Your workout library is empty. Add a workout to get started.</p>
                    )}
                </div>
            </div>

            {/* Quick Log Modal */}
            {logData && (
                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
                    <div className="card w-full max-w-md">
                         <h3 className="text-xl font-bold mb-4 text-white">Log: {logData.name}</h3>
                         <div className="space-y-4">
                             <input type="number" placeholder="Time (mins)" value={logData.time} onChange={e => setLogData({...logData, time: e.target.value})} />
                             <input type="number" placeholder="Calories Burned" value={logData.calories} onChange={e => setLogData({...logData, calories: e.target.value})} />
                             <div className="flex gap-4">
                                 <button onClick={() => setLogData(null)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg w-full">Cancel</button>
                                 <button onClick={handleQuickLog} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg w-full">Log Workout</button>
                             </div>
                         </div>
                     </div>
                 </div>
            )}
        </>
    );
};


const DailyLogPage = ({ date, dailyLogs, onBack, onAddFood, onAddWorkout, onShowMessage }) => {
    const log = dailyLogs[date] || { foods: [], workouts: [] };
    const logDate = new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const [food, setFood] = useState({ name: '', calories: '', protein: '', carbs: '', fats: '' });
    const [workout, setWorkout] = useState({ name: '', time: '', calories: ''});

    const foodTotals = log.foods.reduce((acc, f) => {
        acc.calories += f.calories; acc.protein += f.protein; acc.carbs += f.carbs; acc.fats += f.fats;
        return acc;
    }, { calories: 0, protein: 0, carbs: 0, fats: 0 });

    const workoutCalories = log.workouts.reduce((acc, w) => acc + (w.calories || 0), 0);
    const netCalories = foodTotals.calories - workoutCalories;

    const handleAddFood = () => {
        if (!food.name) {
            onShowMessage('Please enter a food name.');
            return;
        }
        onAddFood(date, {
            name: food.name,
            calories: parseInt(food.calories) || 0,
            protein: parseInt(food.protein) || 0,
            carbs: parseInt(food.carbs) || 0,
            fats: parseInt(food.fats) || 0
        });
        setFood({ name: '', calories: '', protein: '', carbs: '', fats: '' });
    };

    const handleAddWorkout = () => {
        if (!workout.name) {
            onShowMessage('Please enter a workout name.');
            return;
        }
        onAddWorkout(date, {
            name: workout.name,
            time: parseInt(workout.time) || 0,
            calories: parseInt(workout.calories) || 0
        });
        setWorkout({ name: '', time: '', calories: '' });
    };

    return (
        <div className="page active w-full max-w-4xl space-y-8">
            <div className="flex items-center justify-between mb-4">
                <button onClick={onBack} className="text-blue-500 hover:text-blue-400 transition-colors duration-200 ease-in-out text-lg font-semibold">
                    <i className="fas fa-arrow-left mr-2"></i>Back
                </button>
                <h2 className="text-2xl font-bold text-gray-100">{logDate}</h2>
            </div>

            <div className="card p-6 md:p-8">
                <h3 className="text-xl font-bold mb-4 text-white">Summary for {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</h3>
                 <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="text-3xl font-bold text-gray-100">{foodTotals.calories}</div><div className="text-sm font-medium text-gray-400">Consumed</div></div>
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="text-3xl font-bold text-red-500">{workoutCalories}</div><div className="text-sm font-medium text-gray-400">Burned</div></div>
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="text-3xl font-bold text-green-500">{netCalories}</div><div className="text-sm font-medium text-gray-400">Net</div></div>
                </div>
            </div>

            <div className="card">
                <h3 className="text-xl font-bold mb-4 text-white">Log Entries</h3>
                <div className="space-y-4">
                    {log.foods.length === 0 && log.workouts.length === 0 ? <p className="text-gray-500 text-center">No entries for this day.</p> : null}
                    {log.foods.map((entry, i) => (
                         <div key={`food-${i}`} className="p-4 bg-gray-800 rounded-lg flex justify-between items-center"><p className="font-bold text-gray-100">{entry.name}</p><p className="text-sm text-gray-300">{entry.calories} kcal</p></div>
                    ))}
                    {log.workouts.map((entry, i) => (
                        <div key={`workout-${i}`} className="p-4 bg-gray-800 rounded-lg flex justify-between items-center">
                            <p className="font-bold text-gray-100">{entry.name}</p>
                            <span className="text-sm text-gray-300">{entry.time ? `${entry.time} mins / ` : ''}{entry.calories} kcal</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="card">
                <h3 className="text-xl font-bold mb-4 text-white">Add New Entry</h3>
                <div className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="text" placeholder="Food Name" value={food.name} onChange={e => setFood({...food, name: e.target.value})} />
                        <input type="number" placeholder="Calories" value={food.calories} onChange={e => setFood({...food, calories: e.target.value})} />
                        <input type="number" placeholder="Protein (g)" value={food.protein} onChange={e => setFood({...food, protein: e.target.value})} />
                        <input type="number" placeholder="Carbs (g)" className="w-full" value={food.carbs} onChange={e => setFood({...food, carbs: e.target.value})} />
                        <input type="number" placeholder="Fats (g)" className="w-full" value={food.fats} onChange={e => setFood({...food, fats: e.target.value})} />
                        <button onClick={handleAddFood} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"><i className="fas fa-plus mr-2"></i>Add Food</button>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="text" placeholder="Workout Name" className="w-full md:col-span-3" value={workout.name} onChange={e => setWorkout({...workout, name: e.target.value})}/>
                        <input type="number" placeholder="Time (mins)" className="w-full" value={workout.time} onChange={e => setWorkout({...workout, time: e.target.value})}/>
                        <input type="number" placeholder="Calories Burned" className="w-full" value={workout.calories} onChange={e => setWorkout({...workout, calories: e.target.value})}/>
                        <button onClick={handleAddWorkout} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"><i className="fas fa-dumbbell mr-2"></i>Add Workout</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- MAIN APP COMPONENT ---
export default function App() {
    // --- STATE MANAGEMENT ---
    const [users, setUsers] = useStickyState([], 'users', null); // Global list of users
    const [currentUser, setCurrentUser] = useState(null);

    // User-specific data states
    const [dailyLogs, setDailyLogs] = useStickyState({}, 'dailyLogs', currentUser?.id);
    const [targets, setTargets] = useStickyState({ calories: 2000, protein: 150, carbs: 250, fats: 60 }, 'targets', currentUser?.id);
    const [workouts, setWorkouts] = useStickyState([], 'workouts', currentUser?.id);
    const [foods, setFoods] = useStickyState([], 'foods', currentUser?.id);

    // UI state
    const [page, setPage] = useState('main'); // 'main' or 'dailyLog'
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedDate, setSelectedDate] = useState(null);
    const [message, setMessage] = useState('');
    const [showMessage, setShowMessage] = useState(false);

    // --- MESSAGE HANDLING ---
    const displayMessage = (msg) => {
        setMessage(msg);
        setShowMessage(true);
        setTimeout(() => setShowMessage(false), 3000);
    };
    
    // --- PROFILE HANDLERS ---
    const handleAddUser = (name) => {
        const newUser = { id: Date.now(), name };
        setUsers(prev => [...prev, newUser]);
        setCurrentUser(newUser); // Automatically log in as the new user
    };

    const handleSelectUser = (user) => {
        setCurrentUser(user);
    };

    const handleSwitchUser = () => {
        setCurrentUser(null); // This will show the ProfileSwitcher screen
    };

    // --- DATA HANDLERS ---
    const handleLogFood = (food) => {
        const today = new Date().toISOString().split('T')[0];
        const newLogs = { ...dailyLogs };
        if (!newLogs[today]) newLogs[today] = { foods: [], workouts: [] };
        newLogs[today].foods.push(food);
        setDailyLogs(newLogs);
    };

    const handleAddFoodToLibrary = (food) => {
        setFoods(prev => [...prev, food]);
    };
    
    const handleDeleteFoodFromLibrary = (id) => {
        setFoods(prev => prev.filter(f => f.id !== id));
    };

    const handleLogWorkout = (workout) => {
        const today = new Date().toISOString().split('T')[0];
        const newLogs = { ...dailyLogs };
        if (!newLogs[today]) newLogs[today] = { foods: [], workouts: [] };
        newLogs[today].workouts.push(workout);
        setDailyLogs(newLogs);
    };

    const handleAddWorkoutToLibrary = (workoutName) => {
        const newWorkout = { id: Date.now(), name: workoutName };
        setWorkouts(prev => [...prev, newWorkout]);
    };

    const handleDeleteWorkoutFromLibrary = (id) => {
        setWorkouts(prev => prev.filter(w => w.id !== id));
    };

    const handleDateSelect = (date) => {
        setSelectedDate(date);
        setPage('dailyLog');
    };

    const handleAddDailyFood = (date, food) => {
        const newLogs = { ...dailyLogs };
        if (!newLogs[date]) newLogs[date] = { foods: [], workouts: [] };
        newLogs[date].foods.push(food);
        setDailyLogs(newLogs);
    }
    
    const handleAddDailyWorkout = (date, workout) => {
        const newLogs = { ...dailyLogs };
        if (!newLogs[date]) newLogs[date] = { foods: [], workouts: [] };
        newLogs[date].workouts.push(workout);
        setDailyLogs(newLogs);
    }

    // --- RENDER LOGIC ---
    return (
        <div className="bg-[#111111] min-h-screen font-sans p-4 flex justify-center text-gray-200">
            {!currentUser ? (
                <ProfileSwitcher users={users} onSelectUser={handleSelectUser} onAddUser={handleAddUser} onShowMessage={displayMessage} />
            ) : (
                <div className="w-full max-w-4xl space-y-8">
                     <div className="flex justify-between items-center mb-4">
                        <img src="https://placehold.co/300x75/111111/ffffff?text=RBLD+PRJCT" alt="RBLD PRJCT Logo" className="w-48 md:w-64" />
                        <div className="text-right">
                             <p className="text-sm text-gray-400">Profile:</p>
                             <p className="font-bold text-lg text-white">{currentUser.name}</p>
                             <button onClick={handleSwitchUser} className="text-xs text-blue-500 hover:underline">Switch Profile</button>
                        </div>
                    </div>
                    
                    {page === 'main' ? (
                        <>
                            <TabBar activeTab={activeTab} setActiveTab={setActiveTab} />
                            <div className="space-y-8">
                                {activeTab === 'dashboard' && (
                                    <>
                                        <Calendar dailyLogs={dailyLogs} onDateSelect={handleDateSelect} />
                                        <DailySummary dailyLogs={dailyLogs} targets={targets} />
                                    </>
                                )}
                                {activeTab === 'food' && (
                                    <FoodLibrary 
                                        foods={foods}
                                        onAddFood={handleAddFoodToLibrary}
                                        onLogFood={handleLogFood}
                                        onDeleteFood={handleDeleteFoodFromLibrary}
                                        onShowMessage={displayMessage}
                                    />
                                )}
                                 {activeTab === 'workouts' && (
                                    <WorkoutLibrary
                                        workouts={workouts}
                                        onAddWorkout={handleAddWorkoutToLibrary}
                                        onLogWorkout={handleLogWorkout}
                                        onDeleteWorkout={handleDeleteWorkoutFromLibrary}
                                        onShowMessage={displayMessage}
                                    />
                                )}
                                {activeTab === 'targets' && (
                                    <SetTargets targets={targets} onSave={setTargets} onShowMessage={displayMessage} />
                                )}
                            </div>
                        </>
                    ) : (
                        <DailyLogPage 
                            date={selectedDate} 
                            dailyLogs={dailyLogs} 
                            onBack={() => setPage('main')}
                            onAddFood={handleAddDailyFood}
                            onAddWorkout={handleAddDailyWorkout}
                            onShowMessage={displayMessage}
                        />
                    )}
                </div>
            )}
            <MessageBox message={message} show={showMessage} />
        </div>
    );
}


