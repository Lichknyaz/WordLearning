# Инструкция по настройке Android сборки

## Шаг 1: Установка зависимостей

```bash
npm install
```

## Шаг 2: Первоначальная настройка Capacitor

После установки зависимостей выполните:

```bash
# Соберите веб-приложение
npm run build

# Добавьте Android платформу
npx cap add android

# Синхронизируйте проект
npx cap sync android
```

## Шаг 3: Открытие в Android Studio

```bash
npm run cap:open
```

Или вручную:
```bash
npx cap open android
```

## Шаг 4: Сборка APK

1. В Android Studio дождитесь завершения индексации проекта
2. Выберите `Build` → `Build Bundle(s) / APK(s)` → `Build APK(s)`
3. После сборки APK будет находиться в `android/app/build/outputs/apk/debug/app-debug.apk`

## Полезные команды

- `npm run build` - Собрать веб-приложение
- `npm run android:build` - Собрать и синхронизировать с Android
- `npm run android:dev` - Собрать, синхронизировать и открыть Android Studio
- `npm run cap:sync` - Синхронизировать изменения с нативными проектами
- `npm run cap:open` - Открыть Android Studio

## Примечания

- После каждого изменения в веб-коде выполните `npm run build` перед синхронизацией
- При добавлении новых Capacitor плагинов выполните `npx cap sync`
- Для подписанного релиза используйте `Build` → `Generate Signed Bundle / APK` в Android Studio

