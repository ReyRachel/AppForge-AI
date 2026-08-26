# Expo Router AI App Generator

> Build an app that makes apps with Expo Router! Also functions as a React website that generates React websites!

Use [Expo Router](https://docs.expo.dev/router/introduction/) with [AI SDK](https://ai-sdk.dev/docs/getting-started/expo) and [Nativewind](https://www.nativewind.dev/v4/overview/) styling.

◆ Builds websites and native apps  
◆ 100% code sharing  
◆ Fully streamed responses  
◆ Auto installs missing dependencies  
◆ Supports swapping AI models  
◆ DOM components for code blocks  
◆ React Server Actions for bundling

## 🚀 How to use

### 1. Get a FREE API key from OpenRouter

1. Go to: **https://openrouter.ai/**
2. Sign up (free, no credit card needed!)
3. Click on "Keys" tab
4. Create a new API key
5. Copy the key

### 2. Add your API key to `.env`:

```sh
OPENROUTER_API_KEY=your_key_here
EXPO_UNSTABLE_DEPLOY_SERVER=1
```

### 3. Start the app

```sh
npx expo start --web
```

Or for iOS/Android:

```sh
npx expo start
```

## ✨ What's Different

This version uses **OpenRouter** instead of OpenAI/Groq:

- ✅ **100% FREE** - No credit card required
- ✅ **Generous limits** - Perfect for development
- ✅ **Multiple models** - Switch between Llama, Mistral, etc.
- ✅ **Stable streaming** - No compatibility issues
- ✅ **OpenAI-compatible API** - Works with existing AI SDK

## 🎯 How It Works

1. **Chat with AI** - Ask it to build any app
2. **AI generates code** - Using the `generateCode` tool
3. **Code is evaluated** - Via Metro bundler on the server
4. **Preview instantly** - See your app running live
5. **Auto-installs deps** - Missing packages installed automatically

## 📦 Tech Stack

- **Expo Router** - File-based routing for React Native
- **AI SDK** - Vercel's AI SDK for streaming
- **OpenRouter** - Free AI model API
- **NativeWind** - Tailwind for React Native
- **Metro** - React Native bundler
- **React Server Functions** - Server-side code evaluation

## Deploy

> This project uses the local Metro bundler to evaluate React code, this won't work in production without a remote Metro instance running.

Ensure you set the `EXPO_UNSTABLE_DEPLOY_SERVER=1` environment variable to enable [parallel deployments](https://docs.expo.dev/router/reference/api-routes/#native-deployment) to the server.

Deploy on all platforms with Expo Application Services (EAS).

- Deploy the website: `npx eas-cli deploy` — [Learn more](https://docs.expo.dev/eas/hosting/get-started/)
- Deploy on iOS and Android using: `npx eas-cli build` — [Learn more](https://expo.dev/eas)
