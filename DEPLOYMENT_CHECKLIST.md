# 🚀 Cloud Deployment Checklist - SentiHeal

## 📋 **Pre-Deployment System Check**

### **🔍 How to Run Health Check**
1. **Start your development server**: `npm run dev`
2. **Visit health check page**: `http://localhost:3000/health-check`
3. **Review all status indicators** - should be green/working
4. **Test critical features** manually

---

## ✅ **Critical APIs & Services**

### **🤖 AI & Chat Services**
- [ ] **Google AI API** - Chat responses working
- [ ] **Vertex AI API** - Enhanced AI features
- [ ] **Chat API** (`/api/chat`) - Raccu conversations
- [ ] **AI Suggestions** (`/api/ai-suggestion`) - Journal suggestions
- [ ] **Mood Forecasting** (`/api/mood-forecast`) - Mood predictions

### **🗄️ Database & Storage**
- [ ] **Firebase Realtime Database** - User data, mood entries
- [ ] **Firebase Authentication** - User sign-in/sign-up
- [ ] **MongoDB** - Extended data storage (optional)
- [ ] **Redis Cache** - Performance optimization (optional)

### **🎯 Core Features**
- [ ] **Mood Tracking** - Save mood entries
- [ ] **Journal Writing** - Save journal entries with AI suggestions
- [ ] **Raccu Chat** - Conversational AI support
- [ ] **Emotion Mirroring** - Real-time emotion detection
- [ ] **Voice Input** - Speech-to-text functionality
- [ ] **Sound Mixer** - Relaxation soundscapes
- [ ] **Progress Tracking** - Mood streaks and analytics

---

## 🔑 **Environment Variables Check**

### **Firebase Configuration**
```bash
✅ NEXT_PUBLIC_FIREBASE_PROJECT_ID=studio-3079792767-5ecbe
✅ NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBVYnIEYdosZ4dh7DMpUdmAsdJpjJ6vSo4
✅ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=studio-3079792767-5ecbe.firebaseapp.com
✅ NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://studio-3079792767-5ecbe-default-rtdb.firebaseio.com/
```

### **AI Services**
```bash
✅ GOOGLE_AI_API_KEY=AIzaSyArkhY2tB7U2U7VuSdoI0AepXrIuKFiIQE
✅ VERTEX_AI_API_KEY=AQ.Ab8RN6J7zyPdW5q2ixqm3AYjH2eUaPbjszH86cB_T8sxKBfeWg
✅ GOOGLE_VISION_API_KEY=AIzaSyDnz2Cy0Uzoxm4SrhsoL07kZxq7f4jAA2w
✅ GOOGLE_CALENDAR_API_KEY=AIzaSyDnz2Cy0Uzoxm4SrhsoL07kZxq7f4jAA2w
```

### **Database Services**
```bash
✅ MONGODB_URI=mongodb://<username>:<password>@ef617947-30c6-454b-ba23-e0a8628d935e.nam5.firestore.goog:443/senti-database?loadBalanced=true&tls=true&authMechanism=SCRAM-SHA-256&retryWrites=false
✅ UPSTASH_REDIS_REST_URL=https://57b3042b-8011-4280-a98b-1505cfdb098a.upstash.io
✅ UPSTASH_REDIS_REST_TOKEN=57b3042b-8011-4280-a98b-1505cfdb098a
```

### **Feature Flags**
```bash
✅ ENABLE_SPEECH_RECOGNITION=true
✅ GOOGLE_VISION_API_ENABLED=true
✅ GOOGLE_SPEECH_API_ENABLED=true
✅ GOOGLE_TTS_API_ENABLED=true
```

---

## 🧪 **Manual Testing Checklist**

### **🔐 Authentication Flow**
- [ ] **Sign up** with new email works
- [ ] **Sign in** with existing account works
- [ ] **Sign out** works properly
- [ ] **User data** persists across sessions

### **📊 Mood Tracking**
- [ ] **Quick mood check-in** saves to database
- [ ] **Mood calendar** displays entries correctly
- [ ] **Mood streaks** calculate properly
- [ ] **Mood notes** save and display

### **📝 Journal Features**
- [ ] **Journal writing** with AI suggestions
- [ ] **Voice input** transcribes correctly
- [ ] **Journal entries** save to database
- [ ] **Journal history** loads properly

### **🤖 Raccu Chat**
- [ ] **Floating button** opens chat dialog
- [ ] **Side-by-side layout** displays correctly
- [ ] **Chat messages** send and receive
- [ ] **Emotion mirroring** works in real-time
- [ ] **Voice input** in chat works
- [ ] **Chat scrolling** works smoothly

### **🎵 Sound Features**
- [ ] **Sound mixer** plays audio
- [ ] **Synthetic audio** fallback works
- [ ] **YouTube players** load as backup
- [ ] **Volume controls** function properly

### **📱 Responsive Design**
- [ ] **Mobile layout** works on phones
- [ ] **Tablet layout** works on tablets
- [ ] **Desktop layout** works on computers
- [ ] **Touch interactions** work on mobile

---

## 🌐 **Deployment Platforms**

### **Recommended: Vercel (Easiest)**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel

# Follow prompts to connect GitHub and deploy
```

### **Alternative: Netlify**
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=.next
```

### **Alternative: Railway**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway link
railway up
```

---

## 🔧 **Build Configuration**

### **Next.js Configuration**
```javascript
// next.config.js should include:
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'your-domain.com'],
  },
  env: {
    // Environment variables will be automatically included
  }
}
```

### **Package.json Scripts**
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

---

## 🚨 **Pre-Deployment Fixes**

### **Critical Issues to Resolve**
- [ ] **Firebase database rules** - Update for production security
- [ ] **CORS settings** - Configure for your domain
- [ ] **API rate limits** - Set appropriate limits
- [ ] **Error handling** - Ensure graceful failures
- [ ] **Loading states** - All components have loading indicators

### **Security Checklist**
- [ ] **API keys** - All sensitive keys in environment variables
- [ ] **Firebase rules** - Proper read/write permissions
- [ ] **HTTPS** - SSL certificate configured
- [ ] **Input validation** - All user inputs validated
- [ ] **Error messages** - No sensitive info exposed

---

## 📈 **Performance Optimization**

### **Before Deployment**
- [ ] **Image optimization** - All images properly sized
- [ ] **Bundle analysis** - Check for large dependencies
- [ ] **Lazy loading** - Components load when needed
- [ ] **Caching** - API responses cached appropriately
- [ ] **Compression** - Gzip/Brotli enabled

### **Monitoring Setup**
- [ ] **Error tracking** - Sentry or similar configured
- [ ] **Analytics** - Google Analytics or similar
- [ ] **Performance monitoring** - Core Web Vitals tracking
- [ ] **Uptime monitoring** - Health check endpoints

---

## 🎯 **Deployment Steps**

### **1. Final Testing**
```bash
# Run health check
npm run dev
# Visit: http://localhost:3000/health-check
# Ensure all indicators are green
```

### **2. Build for Production**
```bash
# Test production build locally
npm run build
npm run start
# Test all features in production mode
```

### **3. Deploy to Cloud**
```bash
# Using Vercel (recommended)
vercel --prod

# Or using Netlify
netlify deploy --prod

# Or using Railway
railway up
```

### **4. Post-Deployment Verification**
- [ ] **Health check** - Visit `/health-check` on live site
- [ ] **All features** - Test critical user flows
- [ ] **Performance** - Check loading times
- [ ] **Mobile** - Test on actual mobile devices
- [ ] **Error monitoring** - Verify error tracking works

---

## 🎉 **Success Criteria**

### **✅ Ready for Deployment When:**
- [ ] **Health check shows all green** ✅
- [ ] **All critical features working** ✅
- [ ] **Authentication flow complete** ✅
- [ ] **Database operations successful** ✅
- [ ] **AI features responding** ✅
- [ ] **Mobile responsive** ✅
- [ ] **Error handling graceful** ✅
- [ ] **Performance acceptable** ✅

### **🚀 Post-Deployment Success:**
- [ ] **Live site accessible** 🌐
- [ ] **All features working in production** ⚡
- [ ] **Database connections stable** 🗄️
- [ ] **API responses fast** 🚀
- [ ] **Mobile experience smooth** 📱
- [ ] **Error monitoring active** 📊

---

## 📞 **Support & Troubleshooting**

### **Common Issues & Solutions**
1. **API Keys not working** → Check environment variables in deployment platform
2. **Database connection fails** → Verify connection strings and credentials
3. **Build fails** → Check for TypeScript errors and missing dependencies
4. **Features not working** → Check browser console for JavaScript errors
5. **Mobile layout broken** → Test responsive design and touch interactions

### **Health Check URL**
- **Development**: `http://localhost:3000/health-check`
- **Production**: `https://your-domain.com/health-check`

**🎯 Use the health check page to verify everything is working before and after deployment!**
