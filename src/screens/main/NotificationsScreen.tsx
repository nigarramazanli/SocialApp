import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Text, List, Avatar, useTheme, ActivityIndicator, Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { formatDistanceToNow } from 'date-fns';
import firestore from '@react-native-firebase/firestore';

import { useAppSelector } from '../../store';
import { COLLECTIONS } from '../../config/firebase';
import { Notification } from '../../types';

const NotificationsScreen = () => {
  const theme = useTheme();
  const currentUser = useAppSelector(state => state.auth.user);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!currentUser) return;
    try {
      const snapshot = await firestore()
        .collection(COLLECTIONS.USERS)
        .doc(currentUser.uid)
        .collection(COLLECTIONS.NOTIFICATIONS)
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get();

      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Notification[];

      setNotifications(data);

      // Hamısını oxunmuş kimi qeyd et
      const batch = firestore().batch();
      snapshot.docs.forEach(doc => {
        if (!doc.data().read) {
          batch.update(doc.ref, { read: true });
        }
      });
      await batch.commit();
    } catch (error) {
      console.error('Notifications load error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser]);

  useFocusEffect(useCallback(() => { loadNotifications(); }, [loadNotifications]));

  const getMessage = (notification: Notification) => {
    switch (notification.type) {
      case 'like':
        return `${notification.fromUsername} postunuzu bəyəndi`;
      case 'comment':
        return `${notification.fromUsername} postunuza şərh yazdı`;
      case 'follow':
        return `${notification.fromUsername} sizi izləməyə başladı`;
      default:
        return '';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return 'heart';
      case 'comment': return 'comment';
      case 'follow': return 'account-plus';
      default: return 'bell';
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <Appbar.Header>
        <Appbar.Content title="Bildirişlər" />
      </Appbar.Header>

      <FlatList
        data={notifications}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadNotifications();
            }}
          />
        }
        renderItem={({ item }) => (
          <List.Item
            title={getMessage(item)}
            description={formatDistanceToNow(item.createdAt, { addSuffix: true })}
            left={() => (
              <Avatar.Icon
                size={42}
                icon={getIcon(item.type)}
                style={{ backgroundColor: theme.colors.primaryContainer }}
                color={theme.colors.primary}
              />
            )}
            style={!item.read ? { backgroundColor: theme.colors.primaryContainer + '20' } : {}}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge" style={{ opacity: 0.6 }}>
              Hələ bildiriş yoxdur
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { padding: 32, alignItems: 'center', marginTop: 80 },
});

export default NotificationsScreen;
