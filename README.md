# AppForge AI

AppForge AI is an Expo application for turning natural-language prompts into React interface prototypes. It streams responses from an OpenRouter model and displays generated JSX in a browser preview. A Supabase-backed sidebar records titles and timestamps for recent prompts.

Based on [SouravGRoy/Ai-App-Builder](https://github.com/SouravGRoy/Ai-App-Builder).

## Features

- Chat with an AI model about an interface you want to build.
- Stream model responses and view generated code.
- Preview compatible React components in a web iframe.
- Save prompt titles and timestamps to Supabase.
- Use the Expo and React Native interface on web and supported native platforms.

The live code preview is currently available on web only. It expects a default-exported React component named App and supports the simple imports handled by the preview. Generated code should be reviewed before use.

## Technology

Expo and Expo Router provide the application and API route. The Vercel AI SDK streams responses from OpenRouter. React Native, React Native Web and NativeWind power the interface, while Supabase stores history. The preview loads React and Babel from a CDN.

## Getting started

### Prerequisites

- Node.js and npm
- An OpenRouter API key with access to the configured model
- A Supabase project

### Install and configure

From the project directory, install dependencies:

```powershell
npm install
```

Create a file named `.env` in the project root:

```dotenv
OPENROUTER_API_KEY=your_openrouter_api_key
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_UNSTABLE_DEPLOY_SERVER=1
```

Keep the OpenRouter key private. Expo embeds variables prefixed with `EXPO_PUBLIC_` in the client, so use only a Supabase publishable or anonymous key there. Never put a service-role key in the client. The repository ignores local environment files.

In Supabase, create a `chat_history` table with an automatically generated `id`, a text `title`, a timestamp `timestamp`, and a `created_at` timestamp with a default. Configure row-level security and policies appropriate for your users. The current client reads and inserts history without a user identifier, so its data access depends on those policies.

### Run

```powershell
npx expo start --web
```

Open the local address printed by Expo. Enter a prompt such as “Create a responsive task list” and inspect the response and preview.

For native development, run `npx expo start` and follow the Expo prompts. Native preview is not implemented, and API connectivity may require additional configuration.

## How it works

1. The chat interface sends messages to the Expo API route in `src/app/api/chat+api.ts`.
2. The route calls OpenRouter using the AI SDK and streams the response.
3. The interface extracts generated code and displays it in the web preview.
4. Prompt titles and timestamps are inserted into the Supabase `chat_history` table.

The configured model is `deepseek/deepseek-chat-v3.1` in the API route. Availability and pricing depend on OpenRouter and the selected model.

## Project structure

```text
src/app/                 Expo routes and layout
src/app/api/chat+api.ts  Streaming AI endpoint
src/components/          Chat, preview and interface components
src/lib/supabase.ts      Supabase client
assets/                  Images and other static assets
public/                  Public web files
```

## Configuration and deployment

The web output uses an Expo server, so the API route needs a server-capable deployment. The project includes an npm `deploy` script for Expo export and EAS deployment. Configure the environment variables on the deployment platform and review the application before exposing it publicly.

The API currently logs part of the OpenRouter key and request messages, and returns error details to clients. Remove sensitive logging and restrict error responses before deployment. The generated-code preview executes code in an iframe with script and same-origin permissions. Treat generated code as untrusted and strengthen isolation before using this with untrusted users.

## Troubleshooting

- **Git or npm is not recognized** — install the required tool and reopen your terminal.
- **AI requests fail** — check the OpenRouter key, model access, server logs and available account credit.
- **History fails to load or save** — check the Supabase URL, client key, table schema and row-level security policies.
- **Preview is blank or fails** — try a simple default-exported `App` component with inline styles. The preview does not bundle arbitrary imports.
- **Native preview is unavailable** — use the web version for the current iframe preview.

## License and attribution

This project is based on the original repository linked above. No license file was present in the inspected source. Check the original project's permissions before redistributing or publishing it.
