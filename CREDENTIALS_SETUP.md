# 🔐 Credentials Setup - What You Need to Share

## Current Status

✅ **Firebase**: Already connected and working!
- Project ID: `studio-3079792767-5ecbe`
- Database: Connected ✅

## What I Need From You

To integrate Vertex AI and complete the setup, please share:

---

### Option 1: Google AI API Key (Easiest - Recommended for Now)

**What:** API key from Google AI Studio  
**Where to get:** https://makersuite.google.com/app/apikey  
**What to share:** Just the API key string

**Example format:**
```
AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYzAbCdEfG
```

**Steps:**
1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click: **Create API Key**
4. Copy the key
5. Share it with me

✅ **This will work immediately** - Google AI Studio works similarly to Vertex AI for our use case.

---

### Option 2: Vertex AI Service Account (Full Vertex AI)

**What:** Service Account JSON file from Google Cloud  
**Where to get:** Google Cloud Console  
**What to share:** The full JSON content

**Steps to get it:**

1. **Open Google Cloud Console**
   - https://console.cloud.google.com
   - Select project: `studio-3079792767-5ecbe`

2. **Enable APIs**
   - Go to: **APIs & Services** → **Library**
   - Enable: **Vertex AI API**
   - Enable: **Generative Language API**

3. **Create Service Account**
   - Go to: **IAM & Admin** → **Service Accounts**
   - Click: **+ CREATE SERVICE ACCOUNT**
   - Name: `sentiheal-vertex-ai`
   - Click: **CREATE AND CONTINUE**

4. **Grant Roles**
   - Add role: **Vertex AI User**
   - Add role: **AI Platform Developer**
   - Click: **CONTINUE** → **DONE**

5. **Create Key**
   - Click the service account you just created
   - Go to: **KEYS** tab
   - Click: **ADD KEY** → **Create new key**
   - Choose: **JSON**
   - Click: **CREATE**
   - File downloads automatically

6. **Share the JSON**
   - Open the downloaded JSON file
   - Copy ALL the content
   - Share it with me (I'll set it up securely)

**JSON file looks like:**
```json
{
  "type": "service_account",
  "project_id": "studio-3079792767-5ecbe",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "...",
  ...
}
```

---

### Option 3: Both (Recommended for Production)

Share both:
1. **Google AI API Key** (for immediate use)
2. **Service Account JSON** (for full Vertex AI features)

---

## Additional Info Needed

**Vertex AI Region** (if using Option 2):
- Common: `us-central1`, `us-east1`, `us-west1`
- Check: Google Cloud Console → Vertex AI → See available regions
- **Default:** `us-central1` (I can use this if you're unsure)

---

## Quick Setup Summary

**Minimum required:**
1. ✅ Google AI API Key OR Service Account JSON

**Optional but helpful:**
2. Vertex AI Region (defaults to `us-central1` if not provided)
3. Confirmation that APIs are enabled

---

## What Happens Next

Once you share the credentials, I will:

1. ✅ Create `.env.local` file (secure, not in git)
2. ✅ Configure Vertex AI/Google AI integration
3. ✅ Test the connection
4. ✅ Enable personalized questions and plans
5. ✅ Verify Firebase connection (already working)

---

## Security Notes

🔒 **Safe to share:**
- Google AI API Key (can be regenerated anytime)
- Service Account JSON (can be deleted and recreated)
- These are development credentials

⚠️ **Never share:**
- Personal passwords
- Production credentials (if different from dev)

✅ **Security measures:**
- `.env.local` is in `.gitignore` (won't be committed)
- Credentials stay local to your machine
- Can rotate/revoke keys anytime

---

## Ready?

**Send me:**
1. Google AI API Key (easiest option) OR
2. Service Account JSON file content

**And optionally:**
- Vertex AI Region (or I'll use `us-central1`)

Then I'll set everything up! 🚀

