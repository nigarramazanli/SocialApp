import React, { useState } from 'react';
import { View, StyleSheet, Image, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Button, TextInput, useTheme, ActivityIndicator } from 'react-native-paper';
import { launchCamera, launchImageLibrary, Asset } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppDispatch } from '../../store';
import { createNewPost } from '../../store/slices/postsSlice';
import { requestPermission } from '../../services/permissionService';

const CreatePostScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [image, setImage] = useState<Asset | null>(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const pickFromGallery = async () => {
    const granted = await requestPermission('photo');
    if (!granted) return;

    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1080,
      maxHeight: 1080,
    });

    if (result.assets && result.assets[0]) {
      setImage(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    const granted = await requestPermission('camera');
    if (!granted) return;

    const result = await launchCamera({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1080,
      maxHeight: 1080,
    });

    if (result.assets && result.assets[0]) {
      setImage(result.assets[0]);
    }
  };

  const handlePost = async () => {
    if (!image?.uri) {
      Alert.alert('Xəta', 'Zəhmət olmasa şəkil seçin');
      return;
    }

    try {
      setUploading(true);
      await dispatch(createNewPost({ imageUri: image.uri, caption })).unwrap();
      setImage(null);
      setCaption('');
      Alert.alert('Uğurlu', 'Post paylaşıldı!');
      navigation.navigate('Feed');
    } catch (error: any) {
      Alert.alert('Xəta', error.message || 'Post yaradılarkən xəta baş verdi');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text variant="headlineSmall" style={styles.title}>Yeni Post</Text>

          {image?.uri ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: image.uri }} style={styles.image} />
              <Button mode="text" onPress={() => setImage(null)} style={styles.changeBtn}>
                Şəkli dəyişdir
              </Button>
            </View>
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Text variant="bodyLarge" style={{ opacity: 0.6, marginBottom: 16 }}>
                Şəkil seçin
              </Text>
              <View style={styles.pickerRow}>
                <Button mode="contained-tonal" icon="camera" onPress={takePhoto}>
                  Kamera
                </Button>
                <Button mode="contained-tonal" icon="image" onPress={pickFromGallery}>
                  Qalereya
                </Button>
              </View>
            </View>
          )}

          <TextInput
            label="Caption yazın..."
            value={caption}
            onChangeText={setCaption}
            mode="outlined"
            multiline
            numberOfLines={4}
            style={styles.input}
            maxLength={500}
          />
          <Text variant="bodySmall" style={styles.charCount}>
            {caption.length}/500
          </Text>

          <Button
            mode="contained"
            onPress={handlePost}
            disabled={!image || uploading}
            style={styles.postButton}
            contentStyle={styles.buttonContent}
          >
            {uploading ? <ActivityIndicator color="white" /> : 'Paylaş'}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { fontWeight: 'bold', marginBottom: 16 },
  imageContainer: { alignItems: 'center', marginBottom: 16 },
  image: { width: '100%', aspectRatio: 1, borderRadius: 12 },
  changeBtn: { marginTop: 8 },
  imagePlaceholder: {
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  pickerRow: { flexDirection: 'row', gap: 12 },
  input: { marginTop: 8 },
  charCount: { textAlign: 'right', opacity: 0.6, marginTop: 4 },
  postButton: { marginTop: 16, borderRadius: 8 },
  buttonContent: { paddingVertical: 6 },
});

export default CreatePostScreen;
