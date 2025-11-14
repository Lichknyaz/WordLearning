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

## Tech Stack

- Vite
- React 18
- TypeScript
- React Router
- LocalStorage for persistence

