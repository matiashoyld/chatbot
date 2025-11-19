# Chatbot - Visualizador de Probabilidades de Tokens

## Descripción

Aplicación web que permite interactuar con **modelos base** (no fine-tuned) de diferentes proveedores de LLMs. A diferencia de los asistentes conversacionales, estos modelos solo autocompletar texto. La característica principal es la **visualización en tiempo real de las probabilidades de cada token** generado, permitiendo explorar cómo el modelo "piensa" mientras genera texto.

## Características Principales

- **Streaming token por token**: Cada token se muestra en tiempo real a medida que se genera
- **Visualización de probabilidades**: Tokens coloreados según su probabilidad (verde = alta confianza, rojo = baja confianza)
- **Tooltips interactivos**: Al hacer hover sobre un token se muestra:
  - Probabilidad exacta del token
  - Log-probability
  - Top 10 tokens alternativos con sus probabilidades
  - Gráfico de barras de alternativas
- **Multi-proveedor**: Soporte para OpenAI, Together AI, Fireworks AI, DeepInfra, y Cohere
- **Visualización de espacios en blanco**: Los espacios, saltos de línea y tabs se muestran como · ↵ →

## Stack Tecnológico

### Frontend
- **Next.js 14** con App Router
- **React 18** con TypeScript
- **Tailwind CSS** para estilos
- **shadcn/ui** para componentes UI (basado en Radix UI)
- **Framer Motion** para animaciones de tokens
- **Recharts** para gráficos de probabilidades

### Backend
- **Next.js API Routes** con Edge Runtime
- **Server-Sent Events (SSE)** para streaming
- **OpenAI SDK** (usado para todos los proveedores con baseURL custom)
- **Cohere SDK** (solo para Cohere)

### Deployment
- **Vercel** (producción)
- URL actual: https://chatbot-jqt5hs8c5-matiashoyls-projects.vercel.app

## Arquitectura

### Estructura de Providers

Todos los proveedores implementan la interfaz `BaseProvider`:

```typescript
interface BaseProvider {
  streamCompletion(
    model: string,
    prompt: string,
    temperature: number,
    maxTokens: number,
    topP: number,
    logprobs: number
  ): AsyncGenerator<TokenData, void, unknown>;
}
```

### Tipos de Datos

```typescript
interface TokenData {
  token: string;           // El token generado
  logprob: number;        // Log-probability
  probability: number;    // Probabilidad (exp(logprob))
  position: number;       // Posición en la secuencia
  topAlternatives: TokenAlternative[];  // Top K alternativas
}
```

### Flujo de Datos

1. Usuario selecciona proveedor, modelo y escribe prompt
2. Request POST a `/api/complete` con parámetros
3. Servidor crea stream SSE y llama a `provider.streamCompletion()`
4. Cada token se envía como evento SSE: `data: {"token": "...", ...}\n\n`
5. Cliente consume SSE y renderiza tokens con `<Token>` component
6. Al hacer hover, `<Popover>` muestra detalles del token

## Estructura de Archivos Clave

```
/lib
  /providers
    - types.ts              # BaseProvider interface
    - openai.ts            # ✅ Funcional
    - together.ts          # ⚠️ 404 model IDs incorrectos
    - fireworks.ts         # ⚠️ 404 model IDs incorrectos
    - deepinfra.ts         # ⚠️ 404 model IDs incorrectos
    - cohere.ts            # ⚠️ 404 model IDs incorrectos
  /models
    - model-catalog.ts     # Lista de proveedores y modelos
  /utils
    - token-colors.ts      # Mapeo probabilidad → color
  - types.ts               # Tipos compartidos

/app
  /api/complete
    - route.ts             # API endpoint con Edge Runtime
  - page.tsx               # Página principal

/components
  - ChatInterface.tsx      # Componente principal
  - TokenStream.tsx        # Gestión de SSE y renderizado
  - Token.tsx              # Componente individual de token
  - TokenPopoverContent.tsx # Contenido del tooltip
  - ui/                    # Componentes shadcn/ui
```

## Estado Actual de Proveedores

### ✅ OpenAI (Funcional)
- Endpoint: `https://api.openai.com/v1/completions`
- Modelos funcionando:
  - `gpt-3.5-turbo-instruct`
  - `davinci-002`
  - `babbage-002`
- Soporte completo de logprobs (máx 5)

### ⚠️ Otros Proveedores (No Funcionales)
- **Together AI**: Modelos retornan 404
- **Fireworks AI**: Modelos retornan 404
- **DeepInfra**: Modelos retornan 404
- **Cohere**: Modelo retorna 404

**Causa**: Los model IDs en `model-catalog.ts` están desactualizados o son inaccesibles. Muchos proveedores han deprecado el endpoint `/v1/completions` o no soportan logprobs en streaming.

## Configuración

### Variables de Entorno

Crear `.env.local` con:

```bash
OPENAI_API_KEY=sk-...
TOGETHER_API_KEY=...
FIREWORKS_API_KEY=...
DEEPINFRA_API_KEY=...
COHERE_API_KEY=...
```

### Instalación

```bash
npm install
npm run dev  # Desarrollo local
```

### Deploy a Vercel

```bash
vercel --prod
```

Configurar las API keys en Vercel Dashboard → Settings → Environment Variables.

## Características Técnicas Importantes

### Logging Comprehensivo

Todos los proveedores (excepto OpenAI) tienen logging detallado:
- Cada chunk recibido se registra
- Se muestra si tiene choice, logprobs, y el texto
- Se registra el total de chunks y tokens al finalizar

### Manejo de Logprobs

- **OpenAI**: Requiere logprobs estrictos (skip chunks sin logprobs)
- **Otros proveedores**: Usan valores fallback si no hay logprobs:
  - `logprob: 0`
  - `probability: 1.0` (exp(0) = 1)
  - `topAlternatives: []`

### Código de Colores

Basado en probabilidad del token:
- Verde (> 0.5): Muy alta confianza
- Amarillo (0.2 - 0.5): Confianza media
- Naranja (0.05 - 0.2): Confianza baja
- Rojo (< 0.05): Muy baja confianza

## Problemas Conocidos

1. **Solo OpenAI funciona**: Los model IDs de otros proveedores están incorrectos
2. **No hay chat**: Solo completions (autocompletar), no conversaciones
3. **Límite de logprobs**: Varía según proveedor (OpenAI: 5, otros teóricamente 10)
4. **Sin persistencia**: No se guardan historial de completions

## Próximos Pasos Potenciales

1. Actualizar model IDs para proveedores no-OpenAI
2. Investigar si otros proveedores soportan logprobs en `/v1/completions`
3. Considerar migrar a chat completions con logprobs
4. Agregar persistencia de historial
5. Mejorar UI/UX para configuración de parámetros
6. Agregar tests unitarios

## Notas para Agentes de IA

- El usuario quiere trabajar con **modelos base**, no asistentes
- La visualización de probabilidades es el core feature
- OpenAI es el único proveedor que debe funcionar perfectamente
- No hacer cambios que rompan OpenAI
- Los logs son importantes para debugging
- El código usa programación defensiva (null checks, fallbacks)
