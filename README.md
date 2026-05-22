# 📱 SocialApp - React Native Social Media Application

Instagram tipli social media tətbiqi. React Native, Firebase və TypeScript ilə hazırlanıb. Həm iOS, həm də Android platformaları üçün uyğundur.

## Features

- Authentication
- Profile Management
- Post Creation
- Like System
- Comments
- Follow System
- Search
- Push Notifications
- Dark Mode
- Permissions

## Technologies

- React Native 0.74
- TypeScript
- Firebase (Auth, Firestore, Storage, Cloud Messaging)
- Redux Toolkit
- React Navigation 6
- React Native Paper
- react-native-image-picker
- react-native-permissions
- date-fns

## Project Structure 

```
src/
├── components/        
│   └── PostCard.tsx
├── config/             
│   └── firebase.ts
├── navigation/         
│   ├── RootNavigator.tsx
│   ├── AuthNavigator.tsx
│   └── MainNavigator.tsx
├── screens/            
│   ├── auth/           
│   └── main/           
├── services/           
│   ├── authService.ts
│   ├── postService.ts
│   ├── commentService.ts
│   ├── userService.ts
│   ├── permissionService.ts
│   └── notificationService.ts
├── store/             
│   ├── index.ts
│   └── slices/
├── theme/              
├── types/              
└── utils/              
```


### Dependencies

```bash
npm install
# və ya
yarn install
```

