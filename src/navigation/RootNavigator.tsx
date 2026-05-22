import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useAppDispatch, useAppSelector } from '../store';
import { setUser } from '../store/slices/authSlice';
import { COLLECTIONS } from '../config/firebase';
import { User } from '../types';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

interface Props {
  toggleTheme: () => void;
  isDark: boolean;
}

const RootNavigator: React.FC<Props> = ({ toggleTheme, isDark }) => {
  const dispatch = useAppDispatch();
  const { user, initialized } = useAppSelector(state => state.auth);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async firebaseUser => {
      if (firebaseUser) {
        try {
          const userDoc = await firestore()
            .collection(COLLECTIONS.USERS)
            .doc(firebaseUser.uid)
            .get();
          if (userDoc.exists) {
            dispatch(setUser(userDoc.data() as User));
          } else {
            dispatch(setUser(null));
          }
        } catch (error) {
          console.error('İstifadəçi məlumatı yüklənərkən xəta:', error);
          dispatch(setUser(null));
        }
      } else {
        dispatch(setUser(null));
      }
    });

    return unsubscribe;
  }, [dispatch]);

  if (!initialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return user ? <MainNavigator toggleTheme={toggleTheme} isDark={isDark} /> : <AuthNavigator />;
};

export default RootNavigator;
