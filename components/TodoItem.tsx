import React, { useContext } from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';

interface TodoItemProps {
    id: string;
    title: string;
    completed: boolean;
    priority: 'low' | 'medium' | 'high';
    dueDate?: string | Date;
    onDelete: (id: string) => void;
    onToggleComplete: (id: string) => void;
    onStartEdit: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = (props) => {
    const { theme } = useContext(ThemeContext);
    const formattedDate = props.dueDate ? new Date(props.dueDate).toLocaleDateString() : '';

    return (
        <View style={[styles.todoItem, { backgroundColor: theme.card, borderLeftColor: getPriorityColor(props.priority), borderLeftWidth: 6 }]}>
            <Pressable
                onPress={() => props.onToggleComplete(props.id)}
                style={({ pressed }) => [
                    styles.itemContent,
                    pressed && styles.pressedItem,
                ]}
            >
                <View style={styles.textContainer}>
                    <Ionicons
                        name={props.completed ? 'checkmark-circle' : 'ellipse-outline'}
                        size={24}
                        color={props.completed ? theme.success : theme.textSecondary}
                    />
                    <View style={styles.infoContainer}>
                        <Text
                            style={[
                                styles.itemText,
                                { color: theme.text },
                                props.completed && { textDecorationLine: 'line-through', color: theme.textSecondary },
                            ]}
                        >
                            {props.title}
                        </Text>
                        {formattedDate ? <Text style={[styles.dateText, { color: theme.textSecondary }]}>Due: {formattedDate}</Text> : null}
                    </View>
                </View>
            </Pressable>

            <View style={styles.actionsContainer}>
                <Pressable
                    onPress={() => props.onStartEdit(props.id)}
                    style={({ pressed }) => pressed ? styles.pressedIcon : null}
                >
                    <Ionicons name="pencil" size={20} color={theme.text} style={styles.icon} />
                </Pressable>
                <Pressable
                    onPress={() => props.onDelete(props.id)}
                    style={({ pressed }) => pressed ? styles.pressedIcon : null}
                >
                    <Ionicons name="trash" size={20} color={theme.error} style={styles.icon} />
                </Pressable>
            </View>
        </View>
    );
};

const getPriorityColor = (priority: string): string => {
    switch (priority) {
        case 'high': return '#EF4444'; // Red
        case 'medium': return '#F59E0B'; // Amber
        case 'low': return '#10B981'; // Emerald
        default: return 'transparent';
    }
};

const styles = StyleSheet.create({
    todoItem: {
        marginVertical: 8,
        marginHorizontal: 4,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 2,
        shadowColor: 'black',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    itemContent: {
        flex: 1,
        padding: 16,
    },
    textContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    infoContainer: {
        marginLeft: 12,
        flex: 1,
    },
    pressedItem: {
        opacity: 0.7,
    },
    itemText: {
        fontSize: 16,
        fontWeight: '600',
    },
    dateText: {
        fontSize: 12,
        marginTop: 4,
    },
    actionsContainer: {
        flexDirection: 'row',
        paddingRight: 16,
    },
    icon: {
        marginLeft: 16,
    },
    pressedIcon: {
        opacity: 0.5,
    },
});

export default TodoItem;
