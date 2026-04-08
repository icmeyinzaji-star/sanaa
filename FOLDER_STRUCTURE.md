# Sanaa Project Structure

## Updated Folder Structure (2026)

```
sanaa/
├── AUTH_FIX_README.md           # Authentication fixes documentation
├── PROJECT_SUMMARY.md           # Project overview and features
├── README.md                    # Comprehensive setup guide
├── SETUP_GUIDE.md              # Additional setup instructions
├── backend/                     # Node.js + Express API Server
│   ├── package.json
│   ├── tsconfig.json
│   ├── logs/                    # Winston logs
│   ├── scripts/                 # Database setup scripts
│   │   ├── createTables.ts
│   │   ├── fixAuthTrigger.ts
│   │   ├── resetDatabase.ts
│   │   └── setupDatabase.ts
│   └── src/
│       ├── server.ts            # Main server entry point
│       ├── config/              # Configuration files
│       │   ├── database.ts      # Supabase connection
│       │   └── index.ts         # Config exports
│       ├── controllers/         # Route handlers (MVC pattern)
│       │   ├── artistController.ts
│       │   ├── audioController.ts
│       │   ├── authController.ts
│       │   ├── categoryController.ts
│       │   ├── index.ts
│       │   ├── monetizationController.ts
│       │   ├── streamingController.ts
│       │   ├── subscriptionController.ts
│       │   ├── videoController.ts
│       │   └── watchHistoryController.ts
│       ├── middleware/          # Express middleware
│       │   ├── auth.ts          # JWT authentication
│       │   ├── errorHandler.ts  # Global error handling
│       │   ├── rateLimiter.ts   # API rate limiting
│       │   └── validate.ts      # Request validation
│       ├── routes/              # API route definitions
│       │   ├── adminRoutes.ts          # NEW: Admin panel routes
│       │   ├── artistRoutes.ts
│       │   ├── audioRoutes.ts
│       │   ├── authRoutes.ts
│       │   ├── categoryRoutes.ts
│       │   ├── index.ts         # Route aggregator
│       │   ├── monetizationRoutes.ts
│       │   ├── recommendationRoutes.ts # NEW: AI recommendations
│       │   ├── streamingRoutes.ts
│       │   ├── subscriptionRoutes.ts
│       │   ├── videoRoutes.ts
│       │   └── watchHistoryRoutes.ts
│       ├── services/            # Business logic layer
│       │   ├── artistService.ts
│       │   ├── audioService.ts
│       │   ├── index.ts
│       │   ├── monetizationService.ts
│       │   ├── recommendationService.ts # ENHANCED: AI recommendations
│       │   └── streamingService.ts
│       ├── types/               # TypeScript type definitions
│       │   └── index.ts
│       └── utils/               # Utility functions
│           └── logger.ts        # Winston logger configuration
├── database/                    # Supabase database schema
│   ├── fix_auth_trigger.sql
│   ├── schema.sql               # Legacy schema
│   └── schema_v2.sql           # Current schema with all features
├── frontend/                    # React + Vite Web Application
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx              # Main app component
│       ├── index.css            # Global styles
│       ├── main.tsx             # React entry point
│       ├── components/          # Reusable UI components
│       │   ├── layout/
│       │   │   └── Layout.tsx   # Main layout wrapper
│       │   └── player/
│       │       ├── AudioPlayer.tsx # ENHANCED: Premium audio player
│       │       └── VideoPlayer.tsx  # NEW: Premium video player
│       ├── contexts/            # React context providers
│       │   ├── AuthContext.tsx
│       │   └── ThemeContext.tsx
│       ├── pages/               # Page components
│       │   ├── AdminPanel.tsx      # NEW: Admin dashboard
│       │   ├── ArtistDashboard.tsx # NEW: Artist management
│       │   ├── Browse.tsx
│       │   ├── Home.tsx
│       │   ├── Login.tsx
│       │   ├── NotFound.tsx
│       │   ├── Profile.tsx
│       │   ├── Register.tsx
│       │   ├── Search.tsx
│       │   ├── Subscription.tsx
│       │   └── Watch.tsx
│       ├── services/            # API client services
│       │   └── api.ts
│       └── store/               # Zustand state management
│           └── authStore.ts
├── mobile/                      # React Native + Expo Mobile App
│   ├── app.json
│   ├── App.tsx
│   ├── babel.config.js
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       └── screens/             # Mobile app screens
│           ├── BrowseScreen.tsx
│           ├── HomeScreen.tsx
│           ├── LoginScreen.tsx
│           ├── ProfileScreen.tsx
│           ├── RegisterScreen.tsx
│           ├── SearchScreen.tsx
│           ├── SubscriptionScreen.tsx
│           └── WatchScreen.tsx
└── docs/                        # Documentation (suggested)
    ├── api/
    ├── architecture/
    └── deployment/
```

## Key Architecture Improvements

### 1. Enhanced Backend Structure
- **MVC Pattern**: Clear separation of controllers, services, and routes
- **Admin Routes**: Complete admin panel API endpoints
- **Recommendation Engine**: AI-powered personalized content suggestions
- **Enhanced Services**: Improved business logic with better error handling

### 2. Premium Frontend Components
- **Artist Dashboard**: Full content management interface
- **Admin Panel**: Content moderation and platform analytics
- **Video Player**: Netflix-style video player with controls
- **Enhanced Audio Player**: Apple Music-inspired design
- **Recommendations Component**: Personalized content discovery

### 3. Database Enhancements
- **Advanced Schema**: Comprehensive tables for all features
- **Recommendation System**: Database functions for AI suggestions
- **Analytics**: Detailed tracking and reporting capabilities
- **Monetization**: Complete payment and earnings system

### 4. Production Ready Features
- **Error Handling**: Comprehensive error management
- **Logging**: Structured logging with Winston
- **Rate Limiting**: API protection and abuse prevention
- **Validation**: Zod schema validation for all inputs
- **Security**: JWT authentication with refresh tokens

## File Responsibilities

### Backend Controllers
- `authController.ts` - User authentication and authorization
- `audioController.ts` - Audio content management and uploads
- `videoController.ts` - Video content management
- `artistController.ts` - Artist profiles and dashboards
- `adminController.ts` - Administrative functions (pending)
- `monetizationController.ts` - Payments and earnings
- `streamingController.ts` - Playback tracking
- `recommendationController.ts` - AI recommendations (pending)

### Frontend Pages
- `Home.tsx` - Landing page with featured content
- `Browse.tsx` - Content browsing by categories
- `Watch.tsx` - Video player page
- `ArtistDashboard.tsx` - Artist content management
- `AdminPanel.tsx` - Platform administration
- `Search.tsx` - Content discovery
- `Profile.tsx` - User profile management
- `Subscription.tsx` - Subscription management

### Services
- `recommendationService.ts` - AI recommendation algorithms
- `artistService.ts` - Artist business logic
- `audioService.ts` - Audio content operations
- `monetizationService.ts` - Payment processing

## Next Steps for Full Implementation

1. **Video Transcoding Pipeline**
   - Implement FFmpeg for video processing
   - Add HLS/DASH streaming support
   - Create multiple quality variants

2. **CDN Integration**
   - Configure Cloudflare/AWS CloudFront
   - Implement global content delivery
   - Add caching strategies

3. **Real-time Features**
   - WebSocket connections for live updates
   - Real-time analytics dashboard
   - Live chat and social features

4. **Mobile Enhancements**
   - Offline content download
   - Background audio playback
   - Push notifications

5. **Advanced Analytics**
   - User behavior tracking
   - A/B testing framework
   - Performance monitoring

This structure provides a solid foundation for a premium streaming platform with room for future enhancements and scaling.