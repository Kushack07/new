# 🔑 Credentials Checklist - What to Share

## ✅ Already Configured (No Action Needed)
- **Firebase Project ID**: `studio-3079792767-5ecbe`
- **Firebase API Key**: Already in code
- **Firebase Database**: Connected ✅

---

## 📋 What I Need From You

Please provide the following information to complete the Vertex AI integration:

### 1. **Google Cloud Service Account Key** (Required) ⭐

**What it is:** A JSON file that gives the app permission to use Vertex AI

**How to get it:**
1. Go to: https://console.cloud.google.com/iam-admin/serviceaccounts?project=studio-3079792767-5ecbe
2. Click: **+ CREATE SERVICE ACCOUNT**
3. Name: `sentiheal-vertex-ai`
4. Click: **CREATE AND CONTINUE**
5. Add roles:
   - `Vertex AI User`
   - `AI Platform Developer`
6. Click: **CONTINUE** → **DONE**
7. Click on the service account you created
8. Go to: **KEYS** tab → **ADD KEY** → **Create new key** → **JSON**
9. Download the JSON file

**What to share:** The entire content of the JSON file (I'll help you set it up securely)

---

### 2. **Vertex AI Region** (Required) 🌍

**What it is:** The location where Vertex AI is available in your project

**Common values:**
- `us-central1` (Iowa, USA)
- `us-east1` (South Carolina, USA)
- `us-west1` (Oregon, USA)
- `europe-west1` (Belgium)
- `asia-southeast1` (Singapore)

**How to find it:**
1. Go to: https://console.cloud.google.com/vertex-ai?project=studio-3079792767-5ecbe
2. Check the region in the URL or settings
3. Or check: **APIs & Services** → **Vertex AI API** → See available regions

**What to share:** Just the region code, e.g., `us-central1`

---

### 3. **API Status** (To Verify) ✅

Please confirm these APIs are enabled:
- [ ] Vertex AI API
- [ ] Generative Language API (for Gemini)

**How to enable:**
1. Go to: https://console.cloud.google.com/apis/library?project=studio-3079792767-5ecbe
2. Search for "Vertex AI API" → **ENABLE**
3. Search for "Generative Language API" → **ENABLE**

---

### 4. **Optional: Google AI API Key** (Fallback)

**What it is:** Alternative API key if Vertex AI has issues

**How to get:**
1. Go to: https://makersuite.google.com/app/apikey
2. Create an API key
3. Copy the key

**What to share:** The API key string

---

## 📝 Summary - What to Send Me

Send me these 3 things:

1. **Service Account JSON Content** (the entire JSON file content)
2. **Vertex AI Region** (e.g., `us-central1`)
3. **Confirmation** that APIs are enabled

---

## 🔒 Security

**How I'll use it:**
- I'll create a `.env.local` file (already in `.gitignore`)
- Set up environment variables
- Configure the code to use these credentials
- Never commit credentials to git

**After setup:**
- Credentials stay local to your machine
- Production will use environment variables
- Service account has limited permissions (only Vertex AI)

---

## ✅ Quick Test After Setup

Once configured, the system will:
1. ✅ Connect to Vertex AI automatically
2. ✅ Use chat history for personalization
3. ✅ Generate personalized questions
4. ✅ Create personalized wellness plans

**Ready when you are!** 🚀

