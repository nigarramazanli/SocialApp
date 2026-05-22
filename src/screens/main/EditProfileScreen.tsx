import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Pressable } from 'react-native';
import { TextInput, Button, Avatar, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';

import { useAppDispatch, useAppSelector } from '../../store';
import { updateUser } from '../../store/slices/authSlice';
import { updateUserProfile } from '../../services/authService';
import { uploadImage } from '../../services/postService';
import { requestPermission } from '../../services/permissionService';

const EditProfileScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePickPhoto = async () => {
    const granted = await requestPermission('photo');
    if (!granted) return;

    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 600,
      maxHeight: 600,
    });

    if (result.assets && result.assets[0]?.uri) {
      setLocalPhotoUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    if (!displayName.trim()) {
      Alert.alert('Xəta', 'Ad sahəsi boş ola bilməz');
      return;
    }

    setLoading(true);
    try {
      let newPhotoURL = photoURL;

      if (localPhotoUri) {
        newPhotoURL = await uploadImage(
          localPhotoUri,
          `avatars/${user.uid}/${Date.now()}.jpg`,
        );
      }

      const updates = {
        displayName: displayName.trim(),
        bio: bio.trim(),
        photoURL: newPhotoURL,
      };

      await updateUserProfile(user.uid, updates);
      dispatch(updateUser(updates));
      Alert.alert('Uğurlu', 'Profil yeniləndi');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Xəta', error.message || 'Profil yenilənərkən xəta');
    } finally {
      setLoading(false);
    }
  };

  const currentPhoto = localPhotoUri || photoURL;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable onPress={handlePickPhoto} style={styles.avatarContainer}>
          {currentPhoto ? (
            <Avatar.Image size={120} source={{ uri: currentPhoto }} />
          ) : (
            <Avatar.Text size={120} label={user?.username.charAt(0).toUpperCase() || '?'} />
          )}
          <Text variant="bodyMedium" style={{ color: theme.colors.primary, marginTop: 8 }}>
            Şəkli dəyiş
          </Text>
        </Pressable>

        <TextInput
          label="Ad Soyad"
          value={displayName}
          onChangeText={setDisplayName}
          mode="outlined"
          style={styles.input}
        />

        <TextInput
          label="İstifadəçi adı"
          value={user?.username || ''}
          mode="outlined"
          disabled
          style={styles.input}
        />

        <TextInput
          label="Bio"
          value={bio}
          onChangeText={setBio}
          mode="outlined"
          multiline
          numberOfLines={4}
          maxLength={150}
          style={styles.input}
        />

        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          style={styles.saveBtn}
          contentStyle={{ paddingVertical: 6 }}
        >
          Yadda saxla
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 24 },
  avatarContainer: { alignItems: 'center', marginBottom: 24 },
  input: { marginBottom: 12 },
  saveBtn: { marginTop: 16, borderRadius: 8 },
});

export default EditProfileScreen;
