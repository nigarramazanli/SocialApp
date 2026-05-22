# 📱 SocialApp - React Native Social Media Application

Instagram tipli social media tətbiqi. React Native, Firebase və TypeScript ilə hazırlanıb. Həm **iOS**, həm də **Android** platformaları üçün uyğundur.

## ✨ Xüsusiyyətlər

- 🔐 **Authentication** - Email/şifrə ilə qeydiyyat və daxil olma (Firebase Auth)
- 👤 **Profile Management** - Profil şəkli, bio, ad redaktə etmə
- 📸 **Post Creation** - Şəkil yükləmək (kamera və ya qalereyadan), caption yazmaq
- ❤️ **Like System** - Postları bəyənmək/bəyənməni geri almaq
- 💬 **Comments** - Postlara şərh yazmaq
- 👥 **Follow System** - İstifadəçiləri izləmək/izləməyi dayandırmaq
- 🔍 **Search** - İstifadəçi adı ilə axtarış (real-time, debounced)
- 🔔 **Push Notifications** - Firebase Cloud Messaging ilə bildiriş sistemi
- 🌗 **Dark Mode** - Avtomatik və manual dəyişdirilə bilən tema
- 🔑 **Permissions** - Kamera, qalereya və bildiriş icazələri (iOS + Android 13+)

## 🛠 Texnologiyalar

| Texnologiya | Təyinat |
|-------------|---------|
| **React Native 0.74** | Cross-platform mobil framework |
| **TypeScript** | Type safety |
| **Firebase** | Auth, Firestore, Storage, Cloud Messaging |
| **Redux Toolkit** | State management |
| **React Navigation 6** | Stack və Bottom Tab navigation |
| **React Native Paper** | Material Design 3 UI kitabxanası |
| **react-native-image-picker** | Şəkil seçimi |
| **react-native-permissions** | İcazə idarəetməsi |
| **date-fns** | Tarix formatlaması |

## 📁 Proyekt Strukturu

```
src/
├── components/         # Yenidən istifadə olunan UI komponentlər
│   └── PostCard.tsx
├── config/             # Firebase konfiqurasiyası
│   └── firebase.ts
├── navigation/         # Navigation strukturu
│   ├── RootNavigator.tsx
│   ├── AuthNavigator.tsx
│   └── MainNavigator.tsx
├── screens/            # Ekranlar
│   ├── auth/           # Login, Register
│   └── main/           # Feed, Profile, Search, və s.
├── services/           # Business logic (Firebase ilə əlaqə)
│   ├── authService.ts
│   ├── postService.ts
│   ├── commentService.ts
│   ├── userService.ts
│   ├── permissionService.ts
│   └── notificationService.ts
├── store/              # Redux store
│   ├── index.ts
│   └── slices/
├── theme/              # Material Design tema (light/dark)
├── types/              # TypeScript tipləri
└── utils/              # Köməkçi funksiyalar
```

## 🚀 Quraşdırma

### Tələblər

- Node.js >= 18
- React Native CLI
- Xcode 14+ (iOS üçün)
- Android Studio + Android SDK (Android üçün)
- Firebase proyekti

### 1. Asılılıqları yüklə

```bash
npm install
# və ya
yarn install
```

### 2. iOS Pods yüklə

```bash
cd ios && pod install && cd ..
```

### 3. Firebase Konfiqurasiyası

[Firebase Console](https://console.firebase.google.com) üzərində yeni proyekt yaradın və aşağıdakı xidmətləri aktiv edin:

- **Authentication** → Email/Password method
- **Firestore Database**
- **Storage**
- **Cloud Messaging**

Sonra konfiqurasiya fayllarını yerləşdirin:

- **Android**: `google-services.json` faylını `android/app/` qovluğuna
- **iOS**: `GoogleService-Info.plist` faylını `ios/SocialApp/` qovluğuna (Xcode-da əlavə edin)

#### Firestore Security Rules nümunəsi:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;

      match /notifications/{notificationId} {
        allow read, write: if request.auth.uid == userId;
        allow create: if request.auth != null;
      }
    }

    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth.uid == request.resource.data.userId;
      allow update, delete: if request.auth.uid == resource.data.userId
                          || request.auth != null; // like üçün
    }
  }
}
```

### 4. Tətbiqi başlat

```bash
# Android
npm run android

# iOS
npm run ios

# Metro bundler
npm start
```

## 📸 Ekran Şəkilləri

> Tətbiqi quraşdırdıqdan sonra screenshot-ları bu hissəyə əlavə edin

## 🏗 Arxitektura

Tətbiq **feature-based** strukturdadır:

- **Services layer**: Firebase ilə bütün əlaqələr ayrıca service fayllarında izolyasiya olunub
- **Redux Toolkit**: Auth və posts state-i mərkəzdə idarə olunur
- **TypeScript**: Bütün API və komponentlər type-safe-dir
- **Material Design 3**: React Native Paper vasitəsilə müasir UI

## 🔒 Təhlükəsizlik

- Firebase Authentication ilə təhlükəsiz auth flow
- Firestore Security Rules ilə data təhlükəsizliyi
- Permission tələbləri iOS və Android 13+ üçün düzgün idarə olunur
- Sensitive məlumatlar (Firebase config) `.gitignore`-a əlavə oluna bilər

## 📝 Gələcək İnkişaf

- [ ] Real-time chat (DM)
- [ ] Stories (24h)
- [ ] Video post dəstəyi
- [ ] Hashtag və mention sistemi
- [ ] İnfinite scroll pagination
- [ ] Offline support (Redux Persist)
- [ ] Unit testlər (Jest + React Native Testing Library)

## 👨‍💻 Müəllif

Sizin adınız - React Native Developer

## 📄 Lisenziya

MIT
