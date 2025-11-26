import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';

export async function verifyPermissions(): Promise<boolean> {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
        const { status: newStatus } = await Notifications.requestPermissionsAsync();
        if (newStatus !== 'granted') {
            Alert.alert(
                'Insufficient Permissions!',
                'You need to grant notification permissions to use this app.'
            );
            return false;
        }
    }
    return true;
}

export async function scheduleNotificationHandler(title: string, body: string, date: Date): Promise<void> {
    const hasPermission = await verifyPermissions();
    if (!hasPermission) {
        return;
    }

    Notifications.scheduleNotificationAsync({
        content: {
            title: title,
            body: body,
            data: { userName: 'User' },
        },
        trigger: {
            date: date,
        } as any,
    });
}

export function configureNotifications(): void {
    Notifications.setNotificationHandler({
        handleNotification: async () => {
            return {
                shouldShowAlert: true,
                shouldPlaySound: true,
                shouldSetBadge: false,
                shouldShowBanner: true,
                shouldShowList: true,
            };
        },
    });
}
