import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, Pressable } from 'react-native';
import { Searchbar, List, Avatar, Text, useTheme, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { searchUsers } from '../../services/userService';
import { User } from '../../types';

const SearchScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    // Debounce - 400ms gözlə
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const users = await searchUsers(query);
        setResults(users);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top']}>
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="İstifadəçi axtar..."
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.uid}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate('UserProfile', { userId: item.uid })}
            >
              <List.Item
                title={item.username}
                description={item.displayName}
                left={() =>
                  item.photoURL ? (
                    <Avatar.Image size={48} source={{ uri: item.photoURL }} />
                  ) : (
                    <Avatar.Text size={48} label={item.username.charAt(0).toUpperCase()} />
                  )
                }
              />
            </Pressable>
          )}
          ListEmptyComponent={
            !loading && query.trim() ? (
              <View style={styles.empty}>
                <Text variant="bodyLarge" style={{ opacity: 0.6 }}>
                  Nəticə tapılmadı
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  searchContainer: { padding: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { padding: 32, alignItems: 'center' },
});

export default SearchScreen;
