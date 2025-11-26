import React, { useState, useContext } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import apiClient from '../api/client';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

interface RegisterScreenProps {
    navigation: NativeStackNavigationProp<any, 'Register'>;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { theme } = useContext(ThemeContext);

    const registerHandler = async () => {
        if (!name || !email || !password) {
            Alert.alert('Invalid Input', 'Please fill in all fields.');
            return;
        }

        setIsLoading(true);
        try {
            await apiClient.post('/auth/register', {
                name,
                email,
                password,
            });
            Alert.alert('Success', 'Registration successful! Please login.');
            navigation.navigate('Login');
        } catch (error) {
            Alert.alert('Registration Failed', 'Could not create account.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: theme.background }]}
        >
            <View style={styles.content}>
                <View style={styles.headerContainer}>
                    <Ionicons name="person-add" size={64} color={theme.primary} />
                    <Text style={[styles.title, { color: theme.text }]}>Create Account</Text>
                    <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Join us to get started</Text>
                </View>

                <View style={styles.formContainer}>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="person-outline" size={20} color={theme.textSecondary} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Full Name"
                            style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
                            value={name}
                            onChangeText={setName}
                            placeholderTextColor={theme.textSecondary}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Ionicons name="mail-outline" size={20} color={theme.textSecondary} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Email"
                            style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            placeholderTextColor={theme.textSecondary}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed-outline" size={20} color={theme.textSecondary} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Password"
                            style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            placeholderTextColor={theme.textSecondary}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.registerButton, { backgroundColor: theme.primary, opacity: isLoading ? 0.7 : 1 }]}
                        onPress={registerHandler}
                        disabled={isLoading}
                    >
                        <Text style={styles.registerButtonText}>{isLoading ? 'Creating Account...' : 'Register'}</Text>
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: theme.textSecondary }]}>Already have an account?</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={[styles.loginText, { color: theme.primary }]}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
    },
    formContainer: {
        width: '100%',
    },
    inputWrapper: {
        marginBottom: 16,
        position: 'relative',
    },
    inputIcon: {
        position: 'absolute',
        left: 16,
        top: 16,
        zIndex: 1,
    },
    input: {
        padding: 16,
        paddingLeft: 48,
        borderRadius: 12,
        borderWidth: 1,
        fontSize: 16,
    },
    registerButton: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    registerButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 24,
        gap: 8,
    },
    footerText: {
        fontSize: 14,
    },
    loginText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
});

export default RegisterScreen;
