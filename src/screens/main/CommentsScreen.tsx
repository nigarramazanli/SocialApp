import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, IconButton, Avatar, ActivityIndicator, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDistanceToNow } from 'date-fns';

import { addComment, getComments } from '../../services/commentService';
import { Comment } from '../../types';
import { useAppSelector } from '../../store';

const CommentsScreen = ({ route }: any) => {
  const theme = useTheme();
  const { postId } = route.params;
  const currentUser = useAppSelector(state => state.auth.user);

  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadComments = useCallback(async () => {
    try {
      const data = await getComments(postId);
      setComments(data);
    } catch (error) {
      console.error('Comments load error:', error);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => { loadComments(); }, [loadComments]);

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const newComment = await addComment(postId, text.trim());
      setComments(prev => [newComment, ...prev]);
      setText('');
    } catch (error) {
      console.error('Comment send error:', error);
    } finally {
      setSending(false);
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
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          data={comments}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={styles.commentRow}>
              {item.userPhotoURL ? (
                <Avatar.Image size={36} source={{ uri: item.userPhotoURL }} />
              ) : (
                <Avatar.Text size={36} label={item.username.charAt(0).toUpperCase()} />
              )}
              <View style={styles.commentContent}>
                <Text variant="bodyMedium">
                  <Text style={{ fontWeight: '600' }}>{item.username}</Text> {item.text}
                </Text>
                <Text variant="bodySmall" style={{ opacity: 0.6, marginTop: 2 }}>
                  {formatDistanceToNow(item.createdAt, { addSuffix: true })}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text variant="bodyLarge" style={{ opacity: 0.6 }}>
                Hələ şərh yoxdur
              </Text>
            </View>
          }
        />

        <View style={[styles.inputRow, { borderTopColor: theme.colors.outline, backgroundColor: theme.colors.surface }]}>
          {currentUser?.photoURL ? (
            <Avatar.Image size={32} source={{ uri: currentUser.photoURL }} />
          ) : (
            <Avatar.Text size={32} label={currentUser?.username.charAt(0).toUpperCase() || '?'} />
          )}
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Şərh yaz..."
            mode="flat"
            style={styles.input}
            underlineColor="transparent"
            multiline
            maxLength={300}
          />
          <IconButton
            icon="send"
            onPress={handleSend}
            disabled={!text.trim() || sending}
            iconColor={theme.colors.primary}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  commentRow: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-start' },
  commentContent: { flex: 1, marginLeft: 12 },
  empty: { padding: 32, alignItems: 'center' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: { flex: 1, marginHorizontal: 8, backgroundColor: 'transparent', maxHeight: 100 },
});

export default CommentsScreen;
