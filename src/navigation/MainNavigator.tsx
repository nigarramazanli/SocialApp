import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'react-native-paper';

import FeedScreen from '../screens/main/FeedScreen';
import SearchScreen from '../screens/main/SearchScreen';
import CreatePostScreen from '../screens/main/CreatePostScreen';
import NotificationsScreen from '../screens/main/NotificationsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import CommentsScreen from '../screens/main/CommentsScreen';
import EditProfileScreen from '../screens/main/EditProfileScreen';
import { AppTheme } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const FeedStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="FeedHome" component={FeedScreen} options={{ title: 'SocialApp' }} />
    <Stack.Screen name="Comments" component={CommentsScreen} options={{ title: 'Şərhlər' }} />
    <Stack.Screen name="UserProfile" component={ProfileScreen} options={{ title: 'Profil' }} />
  </Stack.Navigator>
);

const ProfileStack = ({ toggleTheme, isDark }: any) => (
  <Stack.Navigator>
    <Stack.Screen name="ProfileHome" options={{ title: 'Profil' }}>
      {props => <ProfileScreen {...props} toggleTheme={toggleTheme} isDark={isDark} />}
    </Stack.Screen>
    <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Profili Redaktə Et' }} />
  </Stack.Navigator>
);

interface Props {
  toggleTheme: () => void;
  isDark: boolean;
}

const MainNavigator: React.FC<Props> = ({ toggleTheme, isDark }) => {
  const theme = useTheme() as AppTheme;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurface,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outline,
        },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, string> = {
            Feed: 'home',
            Search: 'magnify',
            CreatePost: 'plus-box',
            Notifications: 'bell',
            Profile: 'account',
          };
          return <Icon name={icons[route.name] || 'circle'} color={color} size={size} />;
        },
      })}
    >
      <Tab.Screen name="Feed" component={FeedStack} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="CreatePost" component={CreatePostScreen} options={{ title: 'Yarat' }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Bildirişlər' }} />
      <Tab.Screen name="Profile" options={{ title: 'Profil' }}>
        {props => <ProfileStack {...props} toggleTheme={toggleTheme} isDark={isDark} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default MainNavigator;
