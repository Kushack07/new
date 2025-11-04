# API Keys & Credentials Setup Guide

## Required Credentials for Full Integration

To integrate Vertex AI, Google Cloud, and Firebase, you need the following credentials:

---

## 1. Firebase Configuration ✅ (Already Have)

**Location**: `src/firebase/config.ts`

You already have:
- ✅ Firebase Project ID: `studio-3079792767-5ecbe`
- ✅ Firebase API Key: `AIzaSyBVYnIEYdosZ4dh7DMpUdmAsdJpjJ6vSo4`
- ✅ Firebase App ID: `1:1075135034068:web:f29c04eeea12c7d09c8141`
- ✅ Firebase Auth Domain: `studio-3079792767-5ecbe.firebaseapp.com`
- ✅ Firebase Database URL: `https://studio-3079792767-5ecbe-default-rtdb.firebaseio.com/`

**Status**: Firebase is already connected! ✅

---

## 2. Google Cloud Project Information

**What you need to share:**
1. **Google Cloud Project ID**: `studio-3079792767-5ecbe` (same as Firebase)
2. **Vertex AI Region/Location**: Usually `us-central1`, `us-east1`, `us-west1`, etc.
   - Check in Google Cloud Console → Vertex AI → Settings

---

## 3. Google Cloud Service Account (For Vertex AI)

**What you need to provide:**

### Option A: Service Account Key File (Recommended)
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to: **IAM & Admin** → **Service Accounts**
3. Create or select a service account
4. Grant these roles:
   - `Vertex AI User`
   - `AI Platform Developer`
   - `Storage Object Viewer` (if using storage)
5. Create a JSON key:
   - Click the service account → **Keys** → **Add Key** → **Create new key** → **JSON**
6. Share the JSON file content (or path to file)

### Option B: Service Account Email
- Service Account Email (if using Application Default Credentials)
- Format: `your-service-account@studio-3079792767-5ecbe.iam.gserviceaccount.com`

---

## 4. Vertex AI API Configuration

**Required:**
- Enable Vertex AI API in Google Cloud Console
- Enable Generative AI API
- Ensure billing is enabled for Vertex AI

**To enable:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to: **APIs & Services** → **Library**
3. Enable these APIs:
   - ✅ Vertex AI API
   - ✅ Generative Language API (if using Gemini)

---

## 5. Environment Variables Needed

Create a `.env.local` file in the project root with:

```bash
# Google Cloud Project
GOOGLE_CLOUD_PROJECT=studio-3079792767-5ecbe
GOOGLE_CLOUD_LOCATION=us-central1

# Vertex AI Configuration
VERTEX_AI_PROJECT_ID=studio-3079792767-5ecbe
VERTEX_AI_LOCATION=us-central1

# Google Cloud Service Account (JSON content as string OR file path)
# Option 1: JSON file path
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json

# Option 2: JSON content as environment variable (for deployment)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}

# Google AI API Key (for Google AI Studio - optional fallback)
GOOGLE_AI_API_KEY=your-google-ai-api-key-here

# Firebase Admin (if needed for server-side)
FIREBASE_ADMIN_PROJECT_ID=studio-3079792767-5ecbe
```

---

## 6. What Information to Share

Please provide the following:

### Required:
1. ✅ **Google Cloud Project ID**: `studio-3079792767-5ecbe` (you have this)
2. ⏳ **Vertex AI Region**: (e.g., `us-central1`)
3. ⏳ **Service Account Key JSON**: The full content of the service account key file

### Optional but Recommended:
4. **Google AI API Key**: If you want to use Google AI Studio as fallback
   - Get from: [Google AI Studio](https://makersuite.google.com/app/apikey)

---

## 7. How to Get Service Account Key

**Step-by-step:**

1. **Open Google Cloud Console**
   - https://console.cloud.google.com
   - Select project: `studio-3079792767-5ecbe`

2. **Create Service Account**
   - Go to: **IAM & Admin** → **Service Accounts**
   - Click: **+ CREATE SERVICE ACCOUNT**
   - Name: `sentiheal-vertex-ai`
   - Description: `Service account for SentiHeal Vertex AI integration`
   - Click: **CREATE AND CONTINUE**

3. **Grant Permissions**
   - Role: `Vertex AI User`
   - Role: `AI Platform Developer`
   - Click: **CONTINUE** → **DONE**

4. **Create Key**
   - Click on the service account you just created
   - Go to: **KEYS** tab
   - Click: **ADD KEY** → **Create new key**
   - Select: **JSON**
   - Click: **CREATE**
   - File will download automatically

5. **Share the JSON file content**
   - Open the downloaded JSON file
   - Copy the entire content
   - Share it securely (or I can set up environment variables)

---

## 8. Quick Setup Checklist

- [x] Firebase already configured
- [ ] Enable Vertex AI API in Google Cloud Console
- [ ] Enable Generative AI API
- [ ] Create Service Account with Vertex AI permissions
- [ ] Download Service Account Key (JSON)
- [ ] Share Service Account Key JSON content
- [ ] Share Vertex AI Region (usually `us-central1`)
- [ ] Create `.env.local` file with credentials

---

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env.local` to git (it's in `.gitignore`)
- Service Account keys have admin access - keep them secret
- Use environment variables in production
- Rotate keys regularly

---

## After Setup

Once you provide the credentials, I will:
1. ✅ Configure Vertex AI integration
2. ✅ Set up environment variables
3. ✅ Update code to use Vertex AI properly
4. ✅ Test the integration
5. ✅ Ensure Firebase connection works

**What to send me:**
1. Service Account JSON file content (or path)
2. Vertex AI Region (e.g., `us-central1`)
3. Any specific Vertex AI model preferences

