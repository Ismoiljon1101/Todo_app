import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView, RefreshControl } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import apiClient from '../api/client';
import { Ionicons } from '@expo/vector-icons';

interface UserProfile {
    name: string;
    email: string;
    createdAt: string;
}

export default function ProfileScreen() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [name, setName] = useState('');
    const [stats, setStats] = useState({ completed: 0, pending: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const { logout } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        await Promise.all([fetchProfile(), fetchStats()]);
        setLoading(false);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchProfile(), fetchStats()]);
        setRefreshing(false);
    };

    const fetchProfile = async () => {
        try {
            const response = await apiClient.get<UserProfile>('/auth/profile');
            setProfile(response.data);
            setName(response.data.name);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch profile');
        }
    };

    const fetchStats = async () => {
        try {
            const response = await apiClient.get('/tasks');
            const tasks = response.data;
            const completed = tasks.filter((t: any) => t.completed).length;
            const total = tasks.length;
            const pending = total - completed;
            setStats({ completed, pending, total });
        } catch (error) {
            console.log('Failed to fetch stats');
        }
    };

    const updateProfile = async () => {
        try {
            await apiClient.put('/auth/profile', { name });
            Alert.alert('Success', 'Profile updated successfully');
            setIsEditing(false);
            fetchProfile();
        } catch (error) {
            Alert.alert('Error', 'Failed to update profile');
        }
    };

    if (loading && !refreshing) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    const joinDate = profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown';

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.background }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
        >
            <View style={styles.header}>
                <View style={[styles.avatarContainer, { borderColor: theme.primary }]}>
                    <View style={[styles.avatar, { backgroundColor: theme.card }]}>
                        <Text style={[styles.avatarText, { color: theme.primary }]}>
                            {profile?.name ? profile.name[0].toUpperCase() : 'U'}
                        </Text>
                    </View>
                    <View style={[styles.editBadge, { backgroundColor: theme.accent }]}>
                        <Ionicons name="pencil" size={16} color="white" />
                    </View>
                </View>

                {isEditing ? (
                    <View style={styles.editNameContainer}>
                        <TextInput
                            style={[styles.nameInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.card }]}
                            value={name}
                            onChangeText={setName}
                            placeholder="Enter your name"
                            placeholderTextColor={theme.textSecondary}
                            autoFocus
                        />
                        <View style={styles.editActions}>
                            <TouchableOpacity onPress={() => setIsEditing(false)} style={[styles.iconBtn, { backgroundColor: theme.error }]}>
                                <Ionicons name="close" size={20} color="white" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={updateProfile} style={[styles.iconBtn, { backgroundColor: theme.success }]}>
                                <Ionicons name="checkmark" size={20} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={styles.nameContainer}>
                        <Text style={[styles.name, { color: theme.text }]}>{profile?.name || 'User'}</Text>
                        <TouchableOpacity onPress={() => setIsEditing(true)}>
                            <Ionicons name="create-outline" size={20} color={theme.textSecondary} style={{ marginLeft: 8 }} />
                        </TouchableOpacity>
                    </View>
                )}

                <Text style={[styles.email, { color: theme.textSecondary }]}>{profile?.email}</Text>
                <Text style={[styles.joinDate, { color: theme.textSecondary }]}>Joined {joinDate}</Text>
            </View>

            <View style={styles.statsContainer}>
                <View style={[styles.statCard, { backgroundColor: theme.card }]}>
                    <View style={[styles.iconContainer, { backgroundColor: theme.primary + '20' }]}>
                        <Ionicons name="list" size={24} color={theme.primary} />
                    </View>
                    <Text style={[styles.statNumber, { color: theme.text }]}>{stats.total}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Tasks</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: theme.card }]}>
                    <View style={[styles.iconContainer, { backgroundColor: theme.success + '20' }]}>
                        <Ionicons name="checkmark-circle" size={24} color={theme.success} />
                    </View>
                    <Text style={[styles.statNumber, { color: theme.text }]}>{stats.completed}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Completed</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: theme.card }]}>
                    <View style={[styles.iconContainer, { backgroundColor: theme.accent + '20' }]}>
                        <Ionicons name="time" size={24} color={theme.accent} />
                    </View>
                    <Text style={[styles.statNumber, { color: theme.text }]}>{stats.pending}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Pending</Text>
                </View>
            </View>

            <View style={styles.menuContainer}>
                <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme.card }]} onPress={() => Alert.alert('Coming Soon', 'Settings feature is under development.')}>
                    <View style={styles.menuItemLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: theme.textSecondary + '20' }]}>
                            <Ionicons name="settings-outline" size={22} color={theme.text} />
                        </View>
                        <Text style={[styles.menuText, { color: theme.text }]}>Settings</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme.card }]} onPress={() => Alert.alert('Coming Soon', 'Help & Support is under development.')}>
                    <View style={styles.menuItemLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: theme.textSecondary + '20' }]}>
                            <Ionicons name="help-circle-outline" size={22} color={theme.text} />
                        </View>
                        <Text style={[styles.menuText, { color: theme.text }]}>Help & Support</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme.card, marginTop: 20 }]} onPress={logout}>
                    <View style={styles.menuItemLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: theme.error + '20' }]}>
                            <Ionicons name="log-out-outline" size={22} color={theme.error} />
                        </View>
                        <Text style={[styles.menuText, { color: theme.error }]}>Logout</Text>
                    </View>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 20,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
        padding: 4,
        borderRadius: 60,
        borderWidth: 2,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 40,
        fontWeight: 'bold',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'white',
    },
    nameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    editNameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    nameInput: {
        fontSize: 18,
        padding: 8,
        borderWidth: 1,
        borderRadius: 8,
        width: 200,
        marginRight: 10,
    },
    editActions: {
        flexDirection: 'row',
        gap: 8,
    },
    iconBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    email: {
        fontSize: 16,
        marginBottom: 4,
    },
    joinDate: {
        fontSize: 14,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 30,
        gap: 12,
    },
    statCard: {
        flex: 1,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    statNumber: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
    },
    menuContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    menuText: {
        fontSize: 16,
        fontWeight: '600',
    },
});
