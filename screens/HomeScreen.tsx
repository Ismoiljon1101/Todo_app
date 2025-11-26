import React, { useState, useContext, useEffect, useMemo } from 'react';
import { StyleSheet, View, FlatList, Button, Alert, Text, Pressable, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import apiClient from '../api/client';
import { Ionicons } from '@expo/vector-icons';

import TodoItem from '../components/TodoItem';
import TodoInput, { TaskData, GoalToEdit } from '../components/TodoInput';

interface Task {
    _id: string;
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high';
    dueDate?: string | Date;
    completed: boolean;
    createdAt: string;
}

export default function HomeScreen() {
    const [courseGoals, setCourseGoals] = useState<Task[]>([]);
    const [isAddMode, setIsAddMode] = useState<boolean>(false);
    const [goalToEdit, setGoalToEdit] = useState<GoalToEdit | null>(null);
    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
    const [sortBy, setSortBy] = useState<'newest' | 'priority' | 'due'>('newest');
    const [isOffline, setIsOffline] = useState<boolean>(false);
    const authCtx = useContext(AuthContext);
    const { theme, toggleTheme, isDarkMode } = useContext(ThemeContext);
    const navigation = useNavigation();

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state) => {
            setIsOffline(!state.isConnected);
        });
        loadTasks();
        return () => unsubscribe();
    }, []);

    const loadTasks = async () => {
        const storedTasks = await AsyncStorage.getItem('tasks');
        if (storedTasks) {
            setCourseGoals(JSON.parse(storedTasks));
        }

        const netState = await NetInfo.fetch();
        if (netState.isConnected) {
            try {
                const response = await apiClient.get<Task[]>('/tasks');
                setCourseGoals(response.data);
                await AsyncStorage.setItem('tasks', JSON.stringify(response.data));
            } catch (error) {
                console.log('Error fetching tasks', error);
            }
        }
    };

    const saveToStorage = async (tasks: Task[]) => {
        await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const startAddGoalHandler = () => {
        setIsAddMode(true);
        setGoalToEdit(null);
    };

    const addGoalHandler = async (taskData: TaskData) => {
        if (isOffline) {
            const newTask: Task = {
                ...taskData,
                _id: Math.random().toString(),
                createdAt: new Date().toISOString(),
                completed: false
            };
            const updatedGoals = [...courseGoals, newTask];
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
            setIsAddMode(false);
            Alert.alert('Offline', 'Task saved locally. Will sync when online (not implemented yet).');
            return;
        }

        try {
            const response = await apiClient.post<Task>('/tasks', taskData);
            const updatedGoals = [...courseGoals, response.data];
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
            setIsAddMode(false);
        } catch (error) {
            Alert.alert('Error', 'Could not add task.');
        }
    };

    const updateGoalHandler = async (id: string, taskData: TaskData) => {
        if (isOffline) {
            const updatedGoals = courseGoals.map((goal) => (goal._id === id ? { ...goal, ...taskData } : goal));
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
            setIsAddMode(false);
            setGoalToEdit(null);
            return;
        }

        try {
            const response = await apiClient.patch<Task>(`/tasks/${id}`, taskData);
            const updatedGoals = courseGoals.map((goal) => (goal._id === id ? response.data : goal));
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
            setIsAddMode(false);
            setGoalToEdit(null);
        } catch (error) {
            Alert.alert('Error', 'Could not update task.');
        }
    };

    const removeGoalHandler = async (goalId: string) => {
        if (isOffline) {
            const updatedGoals = courseGoals.filter((goal) => goal._id !== goalId);
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
            return;
        }

        try {
            await apiClient.delete(`/tasks/${goalId}`);
            const updatedGoals = courseGoals.filter((goal) => goal._id !== goalId);
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
        } catch (error) {
            Alert.alert('Error', 'Could not delete task.');
        }
    };

    const toggleCompleteHandler = async (goalId: string) => {
        const goal = courseGoals.find((g) => g._id === goalId);
        if (!goal) return;

        if (isOffline) {
            const updatedGoals = courseGoals.map((g) => (g._id === goalId ? { ...g, completed: !g.completed } : g));
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
            return;
        }

        try {
            const response = await apiClient.patch<Task>(`/tasks/${goalId}`, {
                completed: !goal.completed,
            });
            const updatedGoals = courseGoals.map((g) => (g._id === goalId ? response.data : g));
            setCourseGoals(updatedGoals);
            saveToStorage(updatedGoals);
        } catch (error) {
            Alert.alert('Error', 'Could not update task.');
        }
    };

    const startEditHandler = (id: string) => {
        const goal = courseGoals.find((g) => g._id === id);
        if (goal) {
            setGoalToEdit({
                id: goal._id,
                value: goal.title,
                description: goal.description,
                priority: goal.priority,
                dueDate: goal.dueDate,
            });
            setIsAddMode(true);
        }
    };

    const cancelGoalAdditionHandler = () => {
        setIsAddMode(false);
        setGoalToEdit(null);
    };

    const filteredAndSortedGoals = useMemo(() => {
        let filtered = courseGoals;

        if (filter === 'active') {
            filtered = filtered.filter((g) => !g.completed);
        } else if (filter === 'completed') {
            filtered = filtered.filter((g) => g.completed);
        }

        return filtered.sort((a, b) => {
            if (sortBy === 'newest') {
                return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
            } else if (sortBy === 'priority') {
                const priorityMap = { high: 3, medium: 2, low: 1 };
                return (priorityMap[b.priority] || 0) - (priorityMap[a.priority] || 0);
            } else if (sortBy === 'due') {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
            }
            return 0;
        });
    }, [courseGoals, filter, sortBy]);

    return (
        <>
            <ExpoStatusBar style={isDarkMode ? "light" : "dark"} />
            <View style={[styles.appContainer, { backgroundColor: theme.background }]}>
                <View style={styles.header}>
                    <View>
                        <Text style={[styles.headerTitle, { color: theme.text }]}>My Tasks</Text>
                        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
                            {courseGoals.filter(t => !t.completed).length} pending
                        </Text>
                    </View>
                    <View style={styles.headerButtons}>
                        <TouchableOpacity onPress={() => navigation.navigate('Profile' as never)} style={styles.iconButton}>
                            <Ionicons name="person-circle-outline" size={32} color={theme.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={toggleTheme} style={styles.iconButton}>
                            <Ionicons name={isDarkMode ? "sunny" : "moon"} size={28} color={theme.text} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={authCtx.logout} style={styles.iconButton}>
                            <Ionicons name="log-out-outline" size={28} color={theme.error} />
                        </TouchableOpacity>
                    </View>
                </View>

                {isOffline && (
                    <View style={styles.offlineBanner}>
                        <Text style={styles.offlineText}>You are offline</Text>
                    </View>
                )}

                <View style={styles.controls}>
                    <View style={styles.filterContainer}>
                        {(['all', 'active', 'completed'] as const).map((f) => (
                            <Pressable
                                key={f}
                                onPress={() => setFilter(f)}
                                style={[
                                    styles.controlButton,
                                    filter === f && { backgroundColor: theme.primary },
                                    filter !== f && { backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }
                                ]}
                            >
                                <Text style={[
                                    styles.controlText,
                                    { color: filter === f ? 'white' : theme.text }
                                ]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                <View style={styles.goalsContainer}>
                    <FlatList
                        keyExtractor={(item) => item._id}
                        data={filteredAndSortedGoals}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        renderItem={(itemData) => (
                            <TodoItem
                                id={itemData.item._id}
                                title={itemData.item.title}
                                completed={itemData.item.completed}
                                priority={itemData.item.priority}
                                dueDate={itemData.item.dueDate}
                                onDelete={removeGoalHandler}
                                onToggleComplete={toggleCompleteHandler}
                                onStartEdit={startEditHandler}
                            />
                        )}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.fab, { backgroundColor: theme.primary }]}
                    onPress={startAddGoalHandler}
                >
                    <Ionicons name="add" size={30} color="white" />
                </TouchableOpacity>

                <TodoInput
                    visible={isAddMode}
                    onAddTodo={addGoalHandler}
                    onUpdateTodo={updateGoalHandler}
                    onCancel={cancelGoalAdditionHandler}
                    goalToEdit={goalToEdit}
                />
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    appContainer: {
        flex: 1,
        paddingTop: 60,
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    headerSubtitle: {
        fontSize: 14,
        marginTop: 4,
    },
    headerButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconButton: {
        padding: 4,
    },
    offlineBanner: {
        backgroundColor: '#F59E0B',
        padding: 8,
        borderRadius: 8,
        marginBottom: 16,
        alignItems: 'center',
    },
    offlineText: {
        color: 'white',
        fontWeight: 'bold',
    },
    controls: {
        marginBottom: 16,
    },
    filterContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    controlButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
    },
    controlText: {
        fontSize: 14,
        fontWeight: '600',
    },
    goalsContainer: {
        flex: 1,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
});
