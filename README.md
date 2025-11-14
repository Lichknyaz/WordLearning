# Word Learning - Vocabulary Flashcards App

A simple vocabulary learning web application built with Vite, React, and TypeScript.

## Features

- **Group Management**: Create and manage groups of vocabulary cards
- **Card Management**: Add cards in bulk using a simple format
- **Flashcards Training**: Study cards with a flashcard interface
- **Typing Practice**: Practice typing translations with instant feedback

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

## Usage

1. **Create Groups**: Go to the Groups page and create a new group
2. **Add Cards**: Click on a group to view details and add cards in bulk
3. **Study**: Use Flashcards Training or Typing Practice modes to learn

### Bulk Card Format

When adding cards in bulk, use the format:
```
frontText;backText
```

Example:
```
привет;hello
мир;world
добро;good
```

## Android Build (Capacitor)

Приложение может быть собрано для Android с использованием Capacitor.

### Требования

- Node.js и npm
- Android Studio
- Java Development Kit (JDK) 11 или выше

### Первоначальная настройка

1. Установите зависимости:
```bash
npm install
```

2. Соберите веб-приложение:
```bash
npm run build
```

3. Добавьте Android платформу (только при первом запуске):
```bash
npx cap add android
```

4. Синхронизируйте проект с Android:
```bash
npm run cap:sync
```

### Разработка и сборка

**Быстрая сборка и открытие в Android Studio:**
```bash
npm run android:dev
```

**Только синхронизация с Android:**
```bash
npm run android:build
```

**Открыть Android Studio:**
```bash
npm run cap:open
```

### Сборка APK/AAB

1. Откройте проект в Android Studio:
```bash
npm run cap:open
```

2. В Android Studio:
   - Выберите `Build` → `Build Bundle(s) / APK(s)` → `Build APK(s)` для APK
   - Или `Build` → `Generate Signed Bundle / APK` для подписанного релиза

3. APK файл будет находиться в `android/app/build/outputs/apk/`

### Конфигурация

Основные настройки находятся в `capacitor.config.ts`:
- `appId`: Идентификатор приложения (можно изменить)
- `appName`: Название приложения
- `webDir`: Директория с собранным веб-приложением

## Tech Stack

- Vite
- React 18
- TypeScript
- React Router
- LocalStorage for persistence
- Capacitor (для мобильных платформ)

