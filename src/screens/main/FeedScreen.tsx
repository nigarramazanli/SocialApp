import React, { useCallback, useEffect } from 'react';
import { FlatList, RefreshControl, View, StyleSheet } from 'react-native';
import { Text, ActivityIndicator, useTheme, Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { useAppDispatch, useAppSelector } from '../../store';
import { fetchFeed, likePost, setRefreshing } from '../../store/slices/postsSlice';
import PostCard from '../../components/PostCard';

const FeedScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { feed, loading, refreshing } = useAppSelector(state => state.posts);
  const { user } = useAppSelector(state => state.auth);

  const loadFeed = useCallback(() => {
    if (user) dispatch(fetchFeed(user.uid));
  }, [dispatch, user]);

  useFocusEffect(useCallback(() => { loadFeed(); }, [loadFeed]));

  const handleRefresh = () => {
    dispatch(setRefreshing(true));
    loadFeed();
  };

  const handleLike = (postId: string) => {
    if (user) dispatch(likePost({ postId, userId: user.uid }));
  };

  const handleComment = (postId: string) => {
    navigation.navigate('Comments', { postId });
  };

  const handleUserPress = (userId: string) => {
    navigation.navigate('UserProfile', { userId });
  };

  if (loading && feed.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <Appbar.Header>
        <Appbar.Content title="SocialApp" titleStyle={{ fontWeight: 'bold' }} />
      </Appbar.Header>

      <FlatList
        data={feed}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            currentUserId={user?.uid || ''}
            onLike={handleLike}
            onComment={handleComment}
            onUserPress={handleUserPress}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="titleMedium" style={{ opacity: 0.6, textAlign: 'center' }}>
              Hələ post yoxdur.{'\n'}İstifadəçiləri izləyin və ya post yaradın!
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, marginTop: 80 },
});

export default FeedScreen;
