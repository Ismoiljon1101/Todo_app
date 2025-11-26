import React, { useState, useEffect, useContext } from 'react';
import { View, TextInput, Button, StyleSheet, Modal, Text, Pressable, Platform } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { ThemeContext } from '../context/ThemeContext';
import { scheduleNotificationHandler } from '../utils/notifications';

export interface TaskData {
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    dueDate: Date;
}

export interface GoalToEdit {
    id: string;
    value: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high';
    dueDate?: string | Date;
}

interface TodoInputProps {
    visible: boolean;
    onAddTodo: (taskData: TaskData) => void;
    onUpdateTodo: (id: string, taskData: TaskData) => void;
    onCancel: () => void;
    goalToEdit: GoalToEdit | null;
}

const TodoInput: React.FC<TodoInputProps> = (props) => {
    const [title, setTitle] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [dueDate, setDueDate] = useState<Date>(new Date());
    const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
    const { theme } = useContext(ThemeContext);

    useEffect(() => {
        if (props.goalToEdit) {
            setTitle(props.goalToEdit.value);
            setDescription(props.goalToEdit.description || '');
            setPriority(props.goalToEdit.priority || 'medium');
            setDueDate(props.goalToEdit.dueDate ? new Date(props.goalToEdit.dueDate) : new Date());
        } else {
            resetForm();
        }
    }, [props.goalToEdit, props.visible]);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate(new Date());
    };

    const addGoalHandler = () => {
        const taskData: TaskData = {
            title,
            description,
            priority,
            dueDate,
        };

        if (props.goalToEdit) {
            props.onUpdateTodo(props.goalToEdit.id, taskData);
        } else {
            props.onAddTodo(taskData);
            if (dueDate > new Date()) {
                scheduleNotificationHandler('Task Reminder', `Don't forget: ${title}`, dueDate);
            }
        }
        resetForm();
    };

    const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        const currentDate = selectedDate || dueDate;
        setShowDatePicker(Platform.OS === 'ios');
        setDueDate(currentDate);
    };

    return (
        <Modal visible={props.visible} animationType="slide">
            <View style={[styles.inputContainer, { backgroundColor: theme.background }]}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>{props.goalToEdit ? "Edit Task" : "New Task"}</Text>

                <TextInput
                    placeholder="Title"
                    style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.card }]}
                    onChangeText={setTitle}
                    value={title}
                    placeholderTextColor={theme.textSecondary}
                />

                <TextInput
                    placeholder="Description (Optional)"
                    style={[styles.input, styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.card }]}
                    onChangeText={setDescription}
                    value={description}
                    multiline
                    placeholderTextColor={theme.textSecondary}
                />

                <View style={styles.priorityContainer}>
                    <Text style={[styles.label, { color: theme.text }]}>Priority:</Text>
                    <View style={styles.priorityButtons}>
                        {(['low', 'medium', 'high'] as const).map((p) => (
                            <Pressable
                                key={p}
                                style={[
                                    styles.priorityButton,
                                    priority === p && styles.priorityButtonActive,
                                    { backgroundColor: priority === p ? getPriorityColor(p) : theme.card, borderColor: theme.border }
                                ]}
                                onPress={() => setPriority(p)}
                            >
                                <Text style={[styles.priorityText, { color: priority === p ? 'white' : theme.text }]}>{p.toUpperCase()}</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                <View style={styles.dateContainer}>
                    <Pressable onPress={() => setShowDatePicker(true)} style={[styles.dateButton, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <Text style={{ color: theme.text }}>Due: {dueDate.toLocaleDateString()}</Text>
                    </Pressable>
                    {showDatePicker && (
                        <DateTimePicker
                            value={dueDate}
                            mode="date"
                            display="default"
                            onChange={onDateChange}
                        />
                    )}
                </View>

                <View style={styles.buttonContainer}>
                    <View style={styles.button}>
                        <Button title="CANCEL" color={theme.error} onPress={props.onCancel} />
                    </View>
                    <View style={styles.button}>
                        <Button
                            title={props.goalToEdit ? "UPDATE" : "ADD"}
                            color={theme.primary}
                            onPress={addGoalHandler}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const getPriorityColor = (priority: string): string => {
    switch (priority) {
        case 'high': return '#EF4444';
        case 'medium': return '#F59E0B';
        case 'low': return '#10B981';
        default: return '#ccc';
    }
};

const styles = StyleSheet.create({
    inputContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 24,
    },
    input: {
        width: '100%',
        borderWidth: 1,
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    priorityContainer: {
        width: '100%',
        marginBottom: 20,
    },
    label: {
        marginBottom: 8,
        fontSize: 16,
        fontWeight: '600',
    },
    priorityButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    priorityButton: {
        flex: 1,
        padding: 12,
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
    },
    priorityButtonActive: {
        borderWidth: 0,
        elevation: 2,
    },
    priorityText: {
        fontWeight: 'bold',
        fontSize: 12,
    },
    dateContainer: {
        width: '100%',
        marginBottom: 30,
    },
    dateButton: {
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        gap: 16,
    },
    button: {
        flex: 1,
    },
});

export default TodoInput;
