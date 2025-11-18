# Base Model Token Visualizer

An interactive web application for visualizing token probabilities from base (non-finetuned) language models. See exactly how language models generate text, token by token, with full transparency into probability distributions.

## Features

- **Multiple Provider Support**: OpenAI, Together AI, Fireworks AI, DeepInfra, and Cohere
- **Base Model Access**: Work with raw, non-finetuned models that show pure autocomplete behavior
- **Token-by-Token Visualization**: See each token appear with color-coding based on probability
- **Interactive Probability Details**: Hover over any token to see:
  - Exact probability percentage
  - Log probability value
  - Top 10 alternative tokens with their probabilities
  - Visual bar chart of alternatives
- **Real-time Streaming**: Tokens appear as they're generated
- **Configurable Parameters**: Control temperature, max tokens, top-p, and number of alternatives

## Color Coding

Tokens are color-coded based on their probability:
- **Dark Green**: Very high probability (> 50%)
- **Green**: High probability (> 20%)
- **Yellow**: Medium probability (> 5%)
- **Orange**: Low probability (> 1%)
- **Red**: Very low probability (≤ 1%)

## Setup

1. **Clone the repository** (or you're already here!)

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure API keys**:
   Copy `.env.local.example` to `.env.local` and add your API keys:
   ```bash
   cp .env.local.example .env.local
   ```

   Get API keys from:
   - OpenAI: https://platform.openai.com/api-keys
   - Together AI: https://api.together.xyz/settings/api-keys
   - Fireworks AI: https://fireworks.ai/api-keys
   - DeepInfra: https://deepinfra.com/dash/api_keys
   - Cohere: https://dashboard.cohere.com/api-keys

   You only need keys for the providers you want to use.

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser** to [http://localhost:3000](http://localhost:3000)

## Usage

1. Select a **Provider** (e.g., OpenAI, Together AI)
2. Choose a **Model** (base models recommended for pure autocomplete behavior)
3. Enter your **Prompt**
4. Adjust **Configuration**:
   - Temperature: Controls randomness (0 = deterministic, 2 = very random)
   - Max Tokens: How many tokens to generate
   - Top-p: Nucleus sampling parameter
   - Logprobs: Number of alternative tokens to show (1-10, max 5 for OpenAI)
5. Click **Generate**
6. Watch tokens appear in real-time, color-coded by probability
7. **Hover over any token** to see detailed probability information

## Deployment

This app is designed for easy deployment on Vercel:

1. Push your code to GitHub
2. Import the project in Vercel
3. Add your environment variables in the Vercel dashboard
4. Deploy!

Alternatively, deploy with the Vercel CLI:
```bash
vercel
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Animations**: Framer Motion
- **Charts**: Recharts
- **APIs**: OpenAI SDK (compatible with multiple providers), Cohere SDK

## Provider Support

| Provider | Base Models | Max Logprobs | Streaming |
|----------|-------------|--------------|-----------|
| OpenAI | gpt-3.5-turbo-instruct, davinci-002, babbage-002 | 5 | ✅ |
| Together AI | Llama 2/3, Mistral, CodeLlama (base) | 10 | ✅ |
| Fireworks AI | Llama 2, Mistral (base) | 10 | ✅ |
| DeepInfra | Llama 2, Mistral (base) | 10 | ✅ |
| Cohere | Command models | Limited | ✅ |

## Architecture

- **Frontend**: React components with real-time SSE consumption
- **Backend**: Next.js API routes (Edge runtime)
- **Providers**: Abstraction layer supporting multiple APIs
- **Streaming**: Server-Sent Events for token-by-token delivery

## License

MIT

## Contributing

Contributions welcome! Feel free to open issues or submit pull requests.
