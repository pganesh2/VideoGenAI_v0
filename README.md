# AnimalAI Video Generator

A web application that generates AI-powered animal videos from text prompts using Google Veo3 AI.

## Features

- **AI Video Generation**: Create realistic animal videos from text descriptions using Google Veo3 AI
- **Real-time Progress Tracking**: Monitor video generation progress with live updates
- **Modern UI**: Clean, dark-themed interface built with React and Tailwind CSS
- **Video Gallery**: View and manage your recent video generations
- **Cloud Storage**: Secure video storage and streaming using Google Cloud Storage

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **shadcn/ui** components with Radix UI primitives
- **React Query** for state management and caching
- **Wouter** for routing
- **React Hook Form** with Zod validation

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **Drizzle ORM** with PostgreSQL support
- **Google Cloud Storage** for video storage
- **Google Veo3 AI** for video generation

### Database
- **PostgreSQL** (via Neon Database)
- Configured for both development and production environments

## Setup

### Prerequisites
- Node.js 18+ 
- Google Cloud Platform account with Veo3 API access
- PostgreSQL database (or use the built-in Neon database)

### Environment Variables
```env
GOOGLE_API_KEY=your_google_api_key
PRIVATE_OBJECT_DIR=your_object_storage_directory
DEFAULT_OBJECT_STORAGE_BUCKET_ID=your_bucket_id
PUBLIC_OBJECT_SEARCH_PATHS=your_public_paths
```

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd animal-ai-video-generator
```

2. Install dependencies:
```bash
npm install
```

3. Set up your environment variables in `.env`

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Usage

1. **Create a Video**: Enter a text description of the animal scene you want to generate
2. **Select Duration**: Choose video length (typically 5-10 seconds)
3. **Generate**: Click the generate button and watch the progress tracker
4. **View Results**: Once complete, your video will appear in the gallery and can be played directly in the browser

## Example Prompts

- "A majestic tiger walking through a misty forest at dawn"
- "Two dolphins jumping out of crystal clear ocean water"
- "A family of elephants drinking at a watering hole in the African savanna"
- "A red panda climbing bamboo trees in a peaceful forest"

## API Endpoints

- `POST /api/video-generations` - Create a new video generation request
- `GET /api/video-generations` - List all video generations
- `GET /api/video-generations/:id` - Get specific video generation
- `GET /objects/:path` - Serve stored video files

## Development

The project uses Vite for fast development with hot module replacement. The backend and frontend are served on the same port for simplicity.

### File Structure
```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   └── lib/           # Utilities and configuration
├── server/                # Express backend
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Data storage interface
│   └── objectStorage.ts   # Google Cloud Storage integration
├── shared/                # Shared types and schemas
│   └── schema.ts          # Database and API schemas
└── package.json
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.# AnimalAI
