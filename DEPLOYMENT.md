# TeamFlow - Deployment Guide

## Prerequisites

- Node.js 16+ installed
- npm, yarn, or pnpm package manager
- Git for version control

## Building for Production

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables (Optional)

If you want to enable AI features:

```bash
cp .env.example .env
# Edit .env and add your Anthropic API key
```

### 3. Build the Application

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### 4. Preview Production Build Locally

```bash
npm run preview
```

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel provides the easiest deployment for Vite applications.

#### Using Vercel CLI:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

#### Using Vercel Dashboard:

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel auto-detects Vite configuration
6. Click "Deploy"

**Environment Variables:**
- Add `VITE_ANTHROPIC_API_KEY` in Vercel dashboard under Settings → Environment Variables

### Option 2: Netlify

#### Using Netlify CLI:

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=dist
```

#### Using Netlify Dashboard:

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect to GitHub and select your repository
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy site"

**Environment Variables:**
- Add `VITE_ANTHROPIC_API_KEY` in Netlify dashboard under Site settings → Environment variables

### Option 3: GitHub Pages

#### Using gh-pages package:

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
# "deploy": "npm run build && gh-pages -d dist"

# Deploy
npm run deploy
```

**Note:** Update `vite.config.js` to set the correct base path:

```javascript
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
});
```

### Option 4: AWS S3 + CloudFront

#### 1. Build the application:

```bash
npm run build
```

#### 2. Create S3 bucket:

```bash
aws s3 mb s3://your-bucket-name
```

#### 3. Upload files:

```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

#### 4. Configure bucket for static hosting:

```bash
aws s3 website s3://your-bucket-name --index-document index.html --error-document index.html
```

#### 5. Set up CloudFront distribution for HTTPS and CDN

### Option 5: Docker

#### Create Dockerfile:

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Create nginx.conf:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

#### Build and run:

```bash
docker build -t teamflow .
docker run -p 8080:80 teamflow
```

### Option 6: Traditional Web Hosting

1. Build the application: `npm run build`
2. Upload the contents of the `dist/` folder to your web host
3. Configure your server to serve `index.html` for all routes
4. Ensure HTTPS is enabled

## Post-Deployment Checklist

- [ ] Test all pages and features
- [ ] Verify authentication works
- [ ] Check that data persists in localStorage
- [ ] Test AI features (if API key configured)
- [ ] Verify responsive design on mobile
- [ ] Check browser console for errors
- [ ] Test in multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Verify HTTPS is working
- [ ] Check page load performance
- [ ] Test all CRUD operations (Create, Read, Update, Delete)

## Performance Optimization

### Enable Compression

Most hosting providers enable gzip/brotli compression by default. Verify with:

```bash
curl -H "Accept-Encoding: gzip" -I https://your-domain.com
```

### CDN Configuration

For better global performance:
- Use CloudFront (AWS)
- Use Cloudflare
- Use Vercel Edge Network (automatic)
- Use Netlify Edge (automatic)

### Caching Headers

Configure your server to set proper cache headers:

```
Cache-Control: public, max-age=31536000, immutable  # For assets
Cache-Control: no-cache  # For index.html
```

## Monitoring

### Recommended Tools:

- **Vercel Analytics**: Built-in for Vercel deployments
- **Google Analytics**: Add tracking code to index.html
- **Sentry**: For error tracking
- **LogRocket**: For session replay

## Troubleshooting

### Issue: Blank page after deployment

**Solution:** Check browser console for errors. Usually caused by incorrect base path in vite.config.js

### Issue: 404 on page refresh

**Solution:** Configure your server to serve index.html for all routes (SPA routing)

### Issue: Environment variables not working

**Solution:** Ensure variables are prefixed with `VITE_` and rebuild after adding them

### Issue: Slow initial load

**Solution:** 
- Enable compression
- Use CDN
- Check bundle size with `npm run build -- --analyze`

## Security Considerations

1. **API Keys**: Never commit API keys to Git
2. **HTTPS**: Always use HTTPS in production
3. **CORS**: Configure CORS properly if using external APIs
4. **CSP**: Consider adding Content Security Policy headers
5. **Rate Limiting**: Implement rate limiting for API calls

## Continuous Deployment

### GitHub Actions Example:

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Support

For deployment issues, check:
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com)
