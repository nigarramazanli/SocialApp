import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, Image, StyleSheet, Pressable, Dimensions, RefreshControl } from 'react-native';
import { Text, Avatar, Button, IconButton, ActivityIndicator, useTheme, Menu } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { useAppDispatch, useAppSelector } from '../../store';
import { logout, updateUser } from '../../store/slices/authSlice';
import { getUserPosts } from '../../services/postService';
import { followUser, unfollowUser, getUserById } from '../../services/userService';
import { Post, User } from '../../types';

const { width } = Dimensions.get('window');
const IMAGE_SIZE = (width - 6) / 3;

interface Props {
  route?: any;
  navigation: any;
  toggleTheme?: () => void;
  isDark?: boolean;
}

const ProfileScreen: React.FC<Props> = ({ route, navigation, toggleTheme, isDark }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(state => state.auth.user);

  const profileUserId = route?.params?.userId || currentUser?.uid;
  const isOwnProfile = profileUserId === currentUser?.uid;

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isFollowing = currentUser && profileUser
    ? currentUser.following.includes(profileUser.uid)
    : false;

  const loadProfile = useCallback(async () => {
    if (!profileUserId) return;
    try {
      const [user, userPosts] = await Promise.all([
        getUserById(profileUserId),
        getUserPosts(profileUserId),
      ]);
      setProfileUser(user);
      setPosts(userPosts);
    } catch (error) {
      console.error('Profile load error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profileUserId]);

  useFocusEffect(useCallback(() => { loadProfile(); }, [loadProfile]));

  const handleFollow = async () => {
    if (!currentUser || !profileUser || followLoading) return;
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await unfollowUser(currentUser.uid, profileUser.uid);
        dispatch(updateUser({
          following: currentUser.following.filter(id => id !== profileUser.uid),
        }));
      } else {
        await followUser(currentUser.uid, profileUser.uid);
        dispatch(updateUser({
          following: [...currentUser.following, profileUser.uid],
        }));
      }
      await loadProfile();
    } catch (error) {
      console.error('Follow error:', error);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleLogout = () => {
    setMenuVisible(false);
    dispatch(logout());
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!profileUser) {
    return (
      <View style={styles.center}>
        <Text>İstifadəçi tapılmadı</Text>
      </View>
    );
  }

  const renderHeader = () => (
    <View>
      <View style={styles.header}>
        <View style={styles.profileTop}>
          {profileUser.photoURL ? (
            <Avatar.Image size={86} source={{ uri: profileUser.photoURL }} />
          ) : (
            <Avatar.Text size={86} label={profileUser.username.charAt(0).toUpperCase()} />
          )}

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text variant="titleMedium" style={styles.statNumber}>{posts.length}</Text>
              <Text variant="bodySmall">Post</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="titleMedium" style={styles.statNumber}>{profileUser.followers.length}</Text>
              <Text variant="bodySmall">İzləyici</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="titleMedium" style={styles.statNumber}>{profileUser.following.length}</Text>
              <Text variant="bodySmall">İzlənilən</Text>
            </View>
          </View>
        </View>

        <View style={styles.userInfo}>
          <Text variant="titleMedium" style={{ fontWeight: '600' }}>
            {profileUser.displayName}
          </Text>
          <Text variant="bodySmall" style={{ opacity: 0.7 }}>
            @{profileUser.username}
          </Text>
          {profileUser.bio && (
            <Text variant="bodyMedium" style={{ marginTop: 4 }}>
              {profileUser.bio}
            </Text>
          )}
        </View>

        <View style={styles.actions}>
          {isOwnProfile ? (
            <Button mode="contained-tonal" onPress={() => navigation.navigate('EditProfile')} style={{ flex: 1 }}>
              Profili redaktə et
            </Button>
          ) : (
            <Button
              mode={isFollowing ? 'outlined' : 'contained'}
              onPress={handleFollow}
              loading={followLoading}
              style={{ flex: 1 }}
            >
              {isFollowing ? 'İzlənilir' : 'İzlə'}
            </Button>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      {isOwnProfile && (
        <View style={styles.topBar}>
          <Text variant="titleLarge" style={{ fontWeight: 'bold' }}>
            @{profileUser.username}
          </Text>
          <View style={{ flexDirection: 'row' }}>
            {toggleTheme && (
              <IconButton
                icon={isDark ? 'weather-sunny' : 'weather-night'}
                onPress={toggleTheme}
              />
            )}
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={<IconButton icon="dots-vertical" onPress={() => setMenuVisible(true)} />}
            >
              <Menu.Item onPress={handleLogout} title="Çıxış" leadingIcon="logout" />
            </Menu>
          </View>
        </View>
      )}

      <FlatList
        data={posts}
        keyExtractor={item => item.id}
        numColumns={3}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => {
            setRefreshing(true);
            loadProfile();
          }} />
        }
        renderItem={({ item }) => (
          <Pressable style={styles.gridItem}>
            <Image source={{ uri: item.imageURL }} style={styles.gridImage} />
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyPosts}>
            <Text variant="bodyLarge" style={{ opacity: 0.6 }}>
              Hələ post yoxdur
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  header: { padding: 16 },
  profileTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  stats: { flexDirection: 'row', flex: 1, justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statNumber: { fontWeight: 'bold' },
  userInfo: { marginBottom: 16 },
  actions: { flexDirection: 'row', gap: 8 },
  gridItem: { width: IMAGE_SIZE, height: IMAGE_SIZE, margin: 1 },
  gridImage: { width: '100%', height: '100%' },
  emptyPosts: { padding: 32, alignItems: 'center' },
});

export default ProfileScreen;
