# Quotations

Hybrid quote app scaffold with:

- Expo client for iOS, Android, and web
- Local `quotes.json` starter library
- Local SQLite storage for starter quotes and user-authored quotes
- 9:16 quote-story preview and share flow

## App behavior

- On launch, the client refreshes the local starter library from `quotes.json`.
- Users can pull an existing quote by category: random, funny, inspiring, or romantic.
- Users can also create and save their own quotations separately.
- Authors are optional and the preview handles missing authors cleanly.
- Users can optionally add Instagram, Facebook, and X handles to the story footer.

## Run the client

1. Use Node 18 or newer. The current Expo / React Native stack in this repo does not support Node 17.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start Expo:

   ```bash
   npm run start
   ```

## Run checks

```bash
npm run typecheck
```
