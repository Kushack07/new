# Google Cloud Integration Setup Guide

## Current Status
✅ Google AI Studio API Key (working)
✅ Vertex AI API Key (working)  
✅ Firebase Project (working)
✅ Google Cloud Project ID: `studio-3079792767-5ecbe`

## Next Steps for Full Google Cloud Integration

### 1. Create Service Account

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/
   - Select project: `studio-3079792767-5ecbe`

2. **Create Service Account:**
   - Navigate: IAM & Admin → Service Accounts
   - Click "Create Service Account"
   - Name: `genai-app-service-account`
   - Description: `Service account for GenAI application`

3. **Grant Permissions:**
   ```
   Required Roles:
   - Vertex AI User
   - AI Platform Developer
   - Firebase Admin (if using Firebase Admin SDK)
   - Storage Object Viewer (if using Cloud Storage)
   ```

4. **Generate Key:**
   - Click on created service account
   - Go to "Keys" tab
   - Click "Add Key" → "Create new key"
   - Choose JSON format
   - Download the file

### 2. Enable Required APIs

Visit Google Cloud Console → APIs & Services → Library and enable:

```bash
✅ Already Enabled (via Firebase):
- Firebase Realtime Database API
- Firebase Authentication API

🔄 Need to Enable:
- Vertex AI API
- Cloud Functions API
- Cloud Run API  
- Cloud Storage API
- Cloud Speech-to-Text API
- Cloud Text-to-Speech API
- Cloud Vision API (for image analysis)
```

### 3. Environment Configuration

Add to `.env.local`:

```bash
# Current (working)
GOOGLE_AI_API_KEY=AIzaSyDTdhDWR68KzAtjKTQjcDmtlGtEnbZs1wA
VERTEX_AI_API_KEY=AQ.Ab8RN6K8pEJ4f-85i7lPe-rt-Jh6bVp_NfJQp3VFKALvYOjxCA

# Add for full Google Cloud (choose one method):

# Method 1: Service Account File Path
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json

# Method 2: Base64 Encoded JSON (for deployment)
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"studio-3079792767-5ecbe",...}'

# Additional APIs
GOOGLE_CLOUD_SPEECH_API_KEY=your-speech-api-key
GOOGLE_CLOUD_TTS_API_KEY=your-tts-api-key
GOOGLE_CLOUD_VISION_API_KEY=your-vision-api-key
```

### 4. Install Additional Packages

```bash
# For full Vertex AI support
npm install @google-cloud/vertexai

# For other Google Cloud services
npm install @google-cloud/storage
npm install @google-cloud/speech
npm install @google-cloud/text-to-speech
npm install @google-cloud/vision

# Firebase Admin (if not already installed)
npm install firebase-admin
```

### 5. Code Updates Needed

#### A. Vertex AI with Service Account
```typescript
// src/lib/vertex-ai-service-account.ts
import { VertexAI } from '@google-cloud/vertexai';

const vertexAI = new VertexAI({
  project: process.env.GOOGLE_CLOUD_PROJECT,
  location: process.env.VERTEX_AI_LOCATION || 'us-central1',
});

export const model = vertexAI.preview.getGenerativeModel({
  model: 'gemini-2.0-flash-exp',
});
```

#### B. Firebase Admin Setup
```typescript
// src/lib/firebase-admin.ts
import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.GOOGLE_CLOUD_PROJECT,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
    databaseURL: `https://${process.env.GOOGLE_CLOUD_PROJECT}-default-rtdb.firebaseio.com/`,
  });
}

export { admin };
```

## Benefits of Full Google Cloud Integration

### 🔒 **Security**
- Service account authentication (more secure than API keys)
- Fine-grained IAM permissions
- Audit logging and monitoring

### 🚀 **Performance**
- Direct SDK access (faster than REST API)
- Batch operations support
- Streaming responses
- Connection pooling

### 🛠️ **Features**
- Access to all Vertex AI models
- Cloud Functions for serverless logic
- Cloud Storage for file uploads
- Advanced AI services (Vision, Speech, etc.)

### 📊 **Monitoring**
- Cloud Logging
- Cloud Monitoring
- Error Reporting
- Performance insights

## Migration Strategy

### Phase 1: Keep Current Setup (Recommended)
- Your current API keys work perfectly
- No immediate need to change
- Focus on app features first

### Phase 2: Add Service Account (When Ready)
- Set up service account
- Add as fallback to current system
- Test in development

### Phase 3: Full Migration (Production)
- Switch to service account authentication
- Enable additional Google Cloud services
- Deploy with proper credentials

## Cost Considerations

### Current Costs (API Keys):
- Google AI Studio: Free tier available
- Vertex AI: Pay per request
- Firebase: Generous free tier

### Full Google Cloud Costs:
- Vertex AI: Same pricing, but more features
- Cloud Functions: Pay per invocation
- Cloud Storage: Pay per GB stored
- Other services: Pay as you use

## Security Best Practices

1. **Never commit service account JSON to git**
2. **Use environment variables for all credentials**
3. **Rotate API keys regularly**
4. **Use least privilege IAM roles**
5. **Enable audit logging**
6. **Monitor usage and costs**

## When to Upgrade?

**Upgrade to full Google Cloud when:**
- ✅ App is working well with current setup
- ✅ Ready for production deployment
- ✅ Need advanced AI features
- ✅ Want better security and monitoring
- ✅ Planning to scale significantly

**Stay with current setup if:**
- 🔄 Still in development phase
- 🔄 Current features meet your needs
- 🔄 Want to minimize complexity
- 🔄 API keys are working fine
