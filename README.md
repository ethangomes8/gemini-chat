# Gemini Chat - Angular ChatGPT

An Angular single-page application (SPA) allowing users to create conversations and chat with Google's Gemini Flash model directly in the browser.

---

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- Angular CLI (`npm install -g @angular/cli`)

### Installation & Run

1. Clone or navigate to the repository directory:
   ```bash
   cd gemini-chat
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm start
   # or
   ng serve
   ```

4. Open your browser at `http://localhost:4200`.

---

## API Key Configuration

To communicate with Gemini, you need an API key from [Google AI Studio](https://aistudio.google.com/apikey).

There are two ways to provide your key:

1. **Environment file (Recommended for development)**:
   - Copy `src/environments/environment.example.ts` to `src/environments/environment.ts`:
     ```bash
     cp src/environments/environment.example.ts src/environments/environment.ts
     ```
   - Open `src/environments/environment.ts` and set your key:
     ```typescript
     export const environment = {
       production: false,
       geminiApiKey: 'YOUR_GEMINI_API_KEY_HERE',
       geminiModel: 'gemini-2.5-flash'
     };
     ```
   - *Note: `src/environments/environment.ts` is explicitly listed in `.gitignore` and is never committed to Git.*

2. **UI Modal**:
   - In the application header, click on the **🔑 Clé API** button.
   - Enter your key; it will be stored locally in your browser's `localStorage`.

---

## Implemented Features

1. **User Authentication & Profiles**:
   - Required username validated between 2 and 30 characters.
   - User profile persisted in `localStorage`.
   - Conversations are scoped and segregated per user.
   - Ability to switch user or log out from the header.

2. **Conversations Management**:
   - Create, list, open, rename, and delete conversations.
   - Sorted by creation date (newest first).

3. **Dialogue with Gemini**:
   - Empty messages rejected.
   - Full conversation history sent to the REST API (`contents` with `role: 'user' | 'model'` and `parts`).
   - Loading indicator and disabled send button during request completion.
   - Explicit error display with a retry button on failure.

4. **Rich Markdown & Code Display**:
   - Markdown formatted properly (titles, lists, bold, tables, blockquotes).
   - Monospace code blocks with syntax highlighting.
   - One-click "Copy" button on every code snippet.
   - **Security**: Strictly no `bypassSecurityTrustHtml`. Angular's built-in sanitizer and DOMPurify prevent any XSS vulnerability.

5. **Edit & Resend**:
   - Edit any prior user message; subsequent messages are truncated and Gemini regenerates a new reply based on updated history.

6. **Search**:
   - Global keyword search across all conversations (matching titles or message text).
   - Local search within the currently opened conversation.

7. **Persistence**:
   - Complete local persistence with `localStorage`. No data lost on page refresh.

---

## Bonus Features

- **Share via URL (`/share`)**: Share a conversation via a read-only link with base64-encoded URL parameters.
- **Export & Import**: Export conversations to Markdown (`.md`) or JSON (`.json`), and import JSON backup files.
- **Dark Mode**: Switch between Light and Dark themes with theme persistence.
- **Unit Tests**: Unit tests implemented with Vitest (`npm test`).

---

## Libraries Used

- **`marked`** & **`marked-highlight`**: Efficient Markdown parsing and code block tokenization.
- **`highlight.js`**: Syntax coloration for code blocks across supported programming languages.
- **`dompurify`**: HTML sanitization before rendering into Angular templates without bypassing Angular security.

---

## Testing

Run unit tests:
```bash
npm test
```
