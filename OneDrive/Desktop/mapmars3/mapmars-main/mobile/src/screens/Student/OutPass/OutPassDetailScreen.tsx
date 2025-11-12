import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { StudentStackParamList } from '../../../navigation/StudentStack';
import { useOutPassDetailStore } from '../../../store/outpassDetail';
import { Text } from '../../../components/outpass/Text';
import { OutPassTimeline } from '../../../components/outpass/OutPassTimeline';

type Route = RouteProp<StudentStackParamList, 'OutPassDetail'>;

export function OutPassDetailScreen(): JSX.Element {
    const route = useRoute<Route>();
    const { detail, loading, error, load } = useOutPassDetailStore();

    useEffect(() => {
        load(route.params.id).catch(() => null);
    }, [load, route.params.id]);

    if (loading || !detail) {
        return (
            <View style={styles.centered}>
                {loading ? <ActivityIndicator /> : <Text color="danger">{error ?? 'Unable to load out pass'}</Text>}
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.card}>
                <Text variant="title">{detail.student_name ?? 'Out Pass'}</Text>
                <Text variant="caption" color="subtle">
                    Hostel: {detail.hostel_name ?? detail.hostel_id}
                </Text>
                <Text variant="caption" color="subtle">
                    Reason: {detail.reason}
                </Text>
                <Text variant="caption" color="subtle">
                    Status: {detail.status}
                </Text>
                <Text variant="caption" color="subtle">
                    Valid until: {new Date(detail.valid_until).toLocaleString()}
                </Text>
                {detail.note ? (
                    <Text variant="body" style={styles.note}>
                        Note: {detail.note}
                    </Text>
                ) : null}
            </View>

            <Text variant="title" style={styles.timelineHeading}>
                Activity Timeline
            </Text>
            <OutPassTimeline entries={detail.histories} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        gap: 16,
    },
    centered: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    card: {
        padding: 16,
        borderRadius: 16,
        backgroundColor: 'white',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    note: {
        marginTop: 12,
    },
    timelineHeading: {
        marginTop: 16,
    },
});

