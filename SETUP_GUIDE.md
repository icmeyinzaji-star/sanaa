# Sanaa Setup Guide

## Quick Start

### Backend Setup

```bash
cd backend

# Clean install (recommended)
rm -rf node_modules package-lock.json
npm install

# If you still have issues, use:
npm install --legacy-peer-deps
```

### Frontend Setup

```bash
cd frontend

# Clean install (recommended)
rm -rf node_modules package-lock.json
npm install

# If you still have issues, use:
npm install --legacy-peer-deps
```

### Mobile Setup

```bash
cd mobile

# Clean install (recommended)
rm -rf node_modules package-lock.json
npm install

# If you still have issues, use:
npm install --legacy-peer-deps
```

## Fixing Dependency Issues

### Frontend: Vite Version Conflict

The error you're seeing is because `@vitejs/plugin-react@4.7.0` requires `vite@^4.2.0 || ^5.0.0 || ^6.0.0 || ^7.0.0`, but you have `vite@8.0.3`.

**Solution:**
I've updated [`frontend/package.json`](frontend/package.json) to use `vite@^5.0.0` which is compatible with `@vitejs/plugin-react@4.2.0`.

After updating, run:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Backend: Security Vulnerabilities

The security vulnerabilities in `minimatch` are from `@typescript-eslint` packages.

**Solution:**
I've updated [`backend/package.json`](backend/package.json) to use `@typescript-eslint/*@^7.0.0` which has the security fixes.

After updating, run:
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
npm audit fix
```

## Environment Configuration

### Backend Environment

1. Copy the example environment file:
```bash
cd backend
cp .env.example .env
```

2. Edit `.env` with your credentials:
```env
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# JWT
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_here

# Other configurations...
```

### Frontend Environment

1. Create `.env` file:
```bash
cd frontend
touch .env
```

2. Add your API URL:
```env
VITE_API_URL=http://localhost:3000/api/v1
```

## Database Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor
3. Copy and paste the contents of [`database/schema.sql`](database/schema.sql)
4. Run the SQL script
5. Get your Supabase credentials from Settings > API

## Running the Application

### Start Backend
```bash
cd backend
npm run dev
```

The API will be available at `http://localhost:3000`

### Start Frontend
```bash
cd frontend
npm run dev
```

The web app will be available at `http://localhost:5173`

### Start Mobile
```bash
cd mobile
npx expo start
```

Scan the QR code with Expo Go app on your phone.

## Troubleshooting

### Issue: Module not found errors

**Solution:**
```bash
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Clear npm cache
npm cache clean --force

# Reinstall
npm install
```

### Issue: TypeScript errors

**Solution:**
```bash
# Make sure you're using the correct Node.js version
node --version  # Should be 18+

# Rebuild TypeScript
npm run build
```

### Issue: Port already in use

**Solution:**
```bash
# Find process using the port
lsof -i :3000  # For backend
lsof -i :5173  # For frontend

# Kill the process
kill -9 <PID>
```

### Issue: Supabase connection errors

**Solution:**
1. Verify your Supabase URL and keys in `.env`
2. Check if your IP is allowed in Supabase dashboard
3. Ensure the database schema was applied correctly

## Production Deployment

### Backend Deployment

1. Build the TypeScript code:
```bash
cd backend
npm run build
```

2. Start the production server:
```bash
npm start
```

### Frontend Deployment

1. Build the production bundle:
```bash
cd frontend
npm run build
```

2. Deploy the `dist` folder to your hosting service (Vercel, Netlify, etc.)

### Mobile Deployment

1. Build for production:
```bash
cd mobile
eas build --platform all
```

2. Submit to App Store and Google Play

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Express Documentation](https://expressjs.com)
- [React Native Documentation](https://reactnative.dev)
- [Expo Documentation](https://docs.expo.dev)

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Review the error logs
3. Create an issue on GitHub
4. Contact support@sanaa.com
