# Sanaa - Premium African Streaming Platform

A Netflix + Spotify-like experience for African artists and content creators. Built with modern web technologies for scalable, high-performance streaming.

## 🏗️ Architecture Overview

```
sanaa/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/         # Database, middleware config
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, rate limiting
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # Helpers, logging
│   ├── scripts/            # Database setup scripts
│   └── package.json
├── frontend/               # React + Vite web app
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API client
│   │   └── store/          # Zustand state management
│   └── package.json
├── mobile/                 # React Native + Expo app
│   ├── src/
│   │   ├── screens/        # App screens
│   │   └── components/     # Mobile components
│   └── package.json
└── database/               # Supabase schema & migrations
    ├── schema_v2.sql      # Complete database schema
    └── fix_auth_trigger.sql
```

## 🚀 Features

### ✅ Implemented
- **Authentication**: JWT-based auth with Supabase
- **Content Management**: Audio/video upload and streaming
- **Artist Dashboard**: Upload content, view analytics
- **Admin Panel**: Content approval workflow
- **Streaming System**: Track plays, progress saving
- **Monetization**: Subscriptions, mobile money payments
- **Recommendations**: AI-powered personalized suggestions
- **User Experience**: Dark premium UI, smooth animations

### 🔄 In Progress
- **Video Transcoding**: HLS/DASH adaptive streaming
- **CDN Integration**: Global content delivery
- **Offline Download**: Mobile content caching
- **Real-time Analytics**: Live streaming metrics
- **Social Features**: Sharing, comments, follows

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT + Supabase Auth
- **Validation**: Zod schemas
- **Logging**: Winston
- **Rate Limiting**: Express Rate Limit

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **HTTP Client**: Axios

### Mobile
- **Framework**: React Native + Expo
- **Navigation**: React Navigation
- **Storage**: Expo SecureStore
- **Video Playback**: Expo AV

### Database
- **Primary**: Supabase (PostgreSQL)
- **Features**: Row Level Security, Real-time subscriptions
- **Extensions**: UUID, Crypto, pg_trgm

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Expo CLI (for mobile)

### 1. Clone Repository
```bash
git clone https://github.com/your-org/sanaa.git
cd sanaa
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your Supabase credentials
# SUPABASE_URL=your_supabase_url
# SUPABASE_ANON_KEY=your_anon_key
# JWT_SECRET=your_jwt_secret

# Setup database
npm run setup-db

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

### 4. Mobile Setup
```bash
cd ../mobile
npm install

# Start Expo development server
npx expo start
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=5000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=7d
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 🗄️ Database Schema

### Core Tables
- `users`/`profiles` - User accounts
- `artists` - Artist profiles
- `audio_content` - Music tracks
- `videos` - Video content
- `streams` - Playback tracking
- `subscriptions` - User plans
- `recommendations` - AI suggestions

### Key Relationships
- Artists → Audio/Video Content (1:many)
- Users → Streams, Favorites, History (1:many)
- Content → Categories (many:many)

## 🔐 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Token refresh

### Content
- `GET /audio` - List audio content
- `GET /videos` - List video content
- `POST /audio/upload` - Upload track
- `GET /recommendations` - Get personalized recommendations

### Artist Dashboard
- `GET /artists/profile/dashboard` - Artist stats
- `POST /artists/become-artist` - Register as artist

### Admin
- `GET /admin/stats` - Platform statistics
- `GET /admin/pending-content` - Content awaiting approval
- `POST /audio/approve/:id` - Approve content

## 🎨 Design System

### Colors
- **Primary**: Purple (#8B5CF6) to Pink (#EC4899) gradient
- **Background**: Black (#000000)
- **Surface**: Gray-900/50 with backdrop blur
- **Text**: White (#FFFFFF) with gray variants

### Typography
- **Font Family**: System fonts (Inter, -apple-system)
- **Headings**: Bold, 1.5-2rem
- **Body**: Regular, 0.875-1rem

### Components
- **Cards**: Rounded corners, subtle borders, hover effects
- **Buttons**: Gradient backgrounds, smooth animations
- **Inputs**: Dark backgrounds, focus states
- **Navigation**: Horizontal scroll sections, tabbed interfaces

## 🚀 Deployment

### Backend
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Frontend
```bash
# Build for production
npm run build

# Serve static files
npm run preview
```

### Mobile
```bash
# Build for production
npx expo build:android
npx expo build:ios
```

## 🔍 Development

### Available Scripts

#### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm test` - Run tests

#### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

#### Mobile
- `npx expo start` - Start Expo dev server
- `npx expo build` - Build for production

### Code Quality
- **Linting**: ESLint with TypeScript rules
- **Formatting**: Prettier
- **Type Checking**: TypeScript strict mode
- **Testing**: Jest + React Testing Library

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for African artists and content creators
- Inspired by Netflix, Spotify, and Apple Music
- Powered by Supabase for backend infrastructure
- Designed with modern web technologies

---

**Sanaa** - Bringing African stories and music to the world 🌍🎵
│   └── package.json
├── mobile/                 # React Native mobile app
│   ├── src/
│   │   ├── screens/        # Screen components
│   │   ├── components/     # Reusable components
│   │   ├── services/       # API services
│   │   └── store/          # State management
│   └── package.json
├── database/               # Database schema
│   └── schema.sql          # PostgreSQL schema
└── README.md
```

## 🗄️ Database Schema

### Core Tables
- **users** - User accounts and profiles
- **subscription_plans** - Available subscription tiers
- **user_subscriptions** - User subscription records
- **videos** - Video content metadata
- **categories** - Video categories
- **video_categories** - Many-to-many relationship
- **video_qualities** - Different quality variants
- **watch_history** - User viewing history
- **user_favorites** - User's favorite videos
- **video_ratings** - User ratings and reviews
- **devices** - User devices for multi-device support
- **payment_transactions** - Payment records

## 🎬 Video Streaming Best Practices

### 1. Adaptive Bitrate Streaming (ABR)
Implement HLS or DASH for adaptive streaming:

```typescript
// Video quality variants
const videoQualities = [
  { quality: '360p', bitrate: 800, width: 640, height: 360 },
  { quality: '480p', bitrate: 1200, width: 854, height: 480 },
  { quality: '720p', bitrate: 2500, width: 1280, height: 720 },
  { quality: '1080p', bitrate: 5000, width: 1920, height: 1080 },
];
```

### 2. Video Transcoding Pipeline
Use FFmpeg for video transcoding:

```bash
# Generate HLS streams
ffmpeg -i input.mp4 \
  -filter_complex \
  "[0:v]split=4[v1][v2][v3][v4]; \
   [v1]scale=640:360[v1out]; \
   [v2]scale=854:480[v2out]; \
   [v3]scale=1280:720[v3out]; \
   [v4]scale=1920:1080[v4out]" \
  -map "[v1out]" -c:v:0 libx264 -b:v:0 800k \
  -map "[v2out]" -c:v:1 libx264 -b:v:1 1200k \
  -map "[v3out]" -c:v:2 libx264 -b:v:2 2500k \
  -map "[v4out]" -c:v:3 libx264 -b:v:3 5000k \
  -map a:0 -c:a aac -b:a 128k \
  -f hls -hls_time 10 -hls_list_size 0 \
  -hls_segment_filename "stream_%v_%03d.ts" \
  -master_pl_name master.m3u8 \
  -var_stream_map "v:0,a:0 v:1,a:0 v:2,a:0 v:3,a:0" \
  stream_%v.m3u8
```

### 3. CDN Integration
Use CDN for global content delivery:

```typescript
// CDN configuration
const cdnConfig = {
  baseUrl: 'https://cdn.sanaa.com',
  regions: [
    'af-south-1', // Africa (Cape Town)
    'eu-west-1',  // Europe (Ireland)
    'us-east-1',  // US East (N. Virginia)
  ],
  cachePolicy: {
    maxAge: 86400, // 24 hours
    staleWhileRevalidate: 3600, // 1 hour
  },
};
```

### 4. Video Chunking
Implement chunked video delivery:

```typescript
// Video chunk size optimization
const chunkConfig = {
  chunkSize: 1024 * 1024, // 1MB chunks
  preloadChunks: 3, // Preload next 3 chunks
  bufferSize: 10 * 1024 * 1024, // 10MB buffer
};
```

## 🌍 Low Bandwidth Optimization (Africa Context)

### 1. Aggressive Caching
```typescript
// Redis caching strategy
const cacheConfig = {
  videoMetadata: { ttl: 3600 }, // 1 hour
  userSession: { ttl: 86400 }, // 24 hours
  categories: { ttl: 7200 }, // 2 hours
  featuredVideos: { ttl: 1800 }, // 30 minutes
};
```

### 2. Image Optimization
```typescript
// Image optimization settings
const imageConfig = {
  formats: ['webp', 'avif', 'jpg'],
  qualities: {
    thumbnail: 60,
    poster: 75,
    avatar: 80,
  },
  sizes: {
    thumbnail: { width: 320, height: 180 },
    poster: { width: 640, height: 360 },
    avatar: { width: 128, height: 128 },
  },
};
```

### 3. Data Saver Mode
```typescript
// Data saver configuration
const dataSaverConfig = {
  enabled: true,
  defaultQuality: '480p',
  maxQuality: '720p',
  disableAutoplay: true,
  reduceAnimations: true,
  compressImages: true,
};
```

### 4. Offline Support
```typescript
// Offline download configuration
const offlineConfig = {
  maxDownloads: 10,
  maxStorage: 5 * 1024 * 1024 * 1024, // 5GB
  downloadQuality: '720p',
  expiresIn: 30 * 24 * 60 * 60 * 1000, // 30 days
};
```

### 5. Progressive Loading
```typescript
// Progressive loading strategy
const progressiveConfig = {
  initialLoad: 10, // Load first 10 items
  loadMore: 20, // Load 20 more on scroll
  prefetchThreshold: 5, // Prefetch when 5 items from end
};
```

## 🔐 Security Best Practices

### 1. Authentication
- JWT tokens with short expiration (7 days)
- Refresh tokens with longer expiration (30 days)
- Secure token storage (HttpOnly cookies for web, SecureStore for mobile)
- Rate limiting on auth endpoints

### 2. Authorization
- Row Level Security (RLS) in Supabase
- Role-based access control (RBAC)
- Subscription-based content access

### 3. Data Protection
- Password hashing with bcrypt (12 rounds)
- Input validation with Zod
- SQL injection prevention (parameterized queries)
- XSS protection (Content Security Policy)
- CORS configuration

### 4. API Security
- Rate limiting (100 requests per 15 minutes)
- Request size limits (10MB)
- Helmet.js for security headers
- Compression for response optimization

## 📱 Mobile Optimization

### 1. Performance
- Lazy loading of screens
- Image caching
- Video preloading
- Memory management

### 2. Offline Support
- Offline video playback
- Sync watch history when online
- Download management

### 3. Battery Optimization
- Reduce background processes
- Optimize video playback
- Efficient network requests

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Redis (optional, for caching)

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Mobile Setup

```bash
cd mobile
npm install
npx expo start
```

### Database Setup

1. Create a Supabase project
2. Run the schema.sql file in Supabase SQL editor
3. Configure environment variables

## 📊 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user
- `GET /api/v1/auth/profile` - Get user profile
- `PUT /api/v1/auth/profile` - Update user profile
- `PUT /api/v1/auth/change-password` - Change password

### Videos
- `GET /api/v1/videos` - Get all videos (paginated)
- `GET /api/v1/videos/featured` - Get featured videos
- `GET /api/v1/videos/search?q=query` - Search videos
- `GET /api/v1/videos/:id` - Get video by ID or slug
- `GET /api/v1/videos/:id/stream` - Get video stream URL
- `GET /api/v1/videos/category/:categoryId` - Get videos by category

### Categories
- `GET /api/v1/categories` - Get all categories
- `GET /api/v1/categories/:id` - Get category by ID or slug
- `GET /api/v1/categories/:parentId/subcategories` - Get subcategories

### Subscriptions
- `GET /api/v1/subscriptions/plans` - Get all subscription plans
- `GET /api/v1/subscriptions/plans/:id` - Get plan by ID
- `GET /api/v1/subscriptions/current` - Get user's current subscription
- `POST /api/v1/subscriptions` - Create subscription
- `POST /api/v1/subscriptions/:id/cancel` - Cancel subscription
- `POST /api/v1/subscriptions/:id/pause` - Pause subscription
- `POST /api/v1/subscriptions/:id/resume` - Resume subscription
- `GET /api/v1/subscriptions/history` - Get subscription history

### Watch History
- `GET /api/v1/watch-history` - Get user's watch history
- `GET /api/v1/watch-history/continue-watching` - Get continue watching
- `GET /api/v1/watch-history/:videoId` - Get video progress
- `PUT /api/v1/watch-history/:videoId` - Update watch progress
- `DELETE /api/v1/watch-history/:id` - Delete history item
- `DELETE /api/v1/watch-history` - Clear all history

## 🎨 UI/UX Design Principles

### 1. Premium Feel
- Dark theme by default
- Smooth animations and transitions
- High-quality imagery
- Clean typography

### 2. Responsive Design
- Mobile-first approach
- Flexible grid system
- Adaptive layouts
- Touch-friendly interactions

### 3. Accessibility
- WCAG 2.1 compliance
- Keyboard navigation
- Screen reader support
- High contrast mode

### 4. Performance
- Lazy loading
- Code splitting
- Image optimization
- Caching strategies

## 📈 Scalability Considerations

### 1. Database
- Indexes on frequently queried columns
- Connection pooling
- Read replicas for heavy read workloads
- Partitioning for large tables

### 2. Backend
- Horizontal scaling with load balancers
- Microservices architecture (future)
- Message queues for async processing
- Caching layers (Redis)

### 3. Video Storage
- Object storage (S3, R2)
- CDN for global distribution
- Multi-region deployment
- Edge caching

### 4. Monitoring
- Application performance monitoring (APM)
- Error tracking (Sentry)
- Log aggregation
- Real-time analytics

## 🌍 Africa-Specific Optimizations

### 1. Network Conditions
- Adaptive bitrate streaming
- Data saver mode
- Offline downloads
- Progressive loading

### 2. Payment Integration
- Mobile money (M-Pesa, Orange Money)
- Local payment gateways
- Multiple currency support
- Flexible billing cycles

### 3. Content Delivery
- Regional CDN nodes
- Edge caching
- Compressed assets
- Optimized images

### 4. User Experience
- Low data consumption
- Fast loading times
- Offline support
- Multi-language support (French, English, Swahili)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by Netflix and Spotify
- Built for the African market
- Optimized for low bandwidth environments
- Focus on premium user experience

## 📞 Support

For support, email support@sanaa.com or join our Discord community.

---

**Sanaa** - Streaming for Africa 🌍
