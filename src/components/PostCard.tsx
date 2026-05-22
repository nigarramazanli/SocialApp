import React, { memo } from 'react';
import { View, Image, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Text, IconButton, Avatar, useTheme } from 'react-native-paper';
import { formatDistanceToNow } from 'date-fns';
import { Post } from '../types';
import { AppTheme } from '../theme';

const { width } = Dimensions.get('window');

interface Props {
  post: Post;
  currentUserId: string;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onUserPress: (userId: string) => void;
}

const PostCard: React.FC<Props> = ({ post, currentUserId, onLike, onComment, onUserPress }) => {
  const theme = useTheme() as AppTheme;
  const isLiked = post.likes.includes(currentUserId);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.outline }]}>
      {/* Header */}
      <Pressable onPress={() => onUserPress(post.userId)} style={styles.header}>
        {post.userPhotoURL ? (
          <Avatar.Image size={36} source={{ uri: post.userPhotoURL }} />
        ) : (
          <Avatar.Text size={36} label={post.username.charAt(0).toUpperCase()} />
        )}
        <View style={styles.headerText}>
          <Text variant="titleSmall" style={{ fontWeight: '600' }}>
            {post.username}
          </Text>
          <Text variant="bodySmall" style={{ opacity: 0.6 }}>
            {formatDistanceToNow(post.createdAt, { addSuffix: true })}
          </Text>
        </View>
      </Pressable>

      {/* Image */}
      <Image source={{ uri: post.imageURL }} style={styles.image} resizeMode="cover" />

      {/* Actions */}
      <View style={styles.actions}>
        <IconButton
          icon={isLiked ? 'heart' : 'heart-outline'}
          iconColor={isLiked ? theme.colors.like : theme.colors.onSurface}
          size={26}
          onPress={() => onLike(post.id)}
        />
        <IconButton
          icon="comment-outline"
          size={26}
          onPress={() => onComment(post.id)}
        />
      </View>

      {/* Stats */}
      <View style={styles.content}>
        {post.likes.length > 0 && (
          <Text variant="bodyMedium" style={{ fontWeight: '600', marginBottom: 4 }}>
            {post.likes.length} {post.likes.length === 1 ? 'bəyənmə' : 'bəyənmə'}
          </Text>
        )}

        {!!post.caption && (
          <Text variant="bodyMedium" style={styles.caption}>
            <Text style={{ fontWeight: '600' }}>{post.username}</Text> {post.caption}
          </Text>
        )}

        {post.commentsCount > 0 && (
          <Pressable onPress={() => onComment(post.id)}>
            <Text variant="bodySmall" style={styles.commentsLink}>
              {post.commentsCount} şərhin hamısına bax
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  headerText: { marginLeft: 12, flex: 1 },
  image: { width, height: width, backgroundColor: '#000' },
  actions: { flexDirection: 'row', paddingHorizontal: 4 },
  content: { paddingHorizontal: 12, paddingBottom: 12 },
  caption: { marginBottom: 4 },
  commentsLink: { opacity: 0.6, marginTop: 4 },
});

export default memo(PostCard);
