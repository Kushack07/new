# Google Cloud Storage Authentication Setup

## 🚨 **Current Issue**
```
Error: Could not load the default credentials
```

Your Google Cloud Storage needs proper authentication credentials to access the `sentiheal_bkt01` bucket.

## 🔧 **Solution Options**

### **Option 1: Service Account Key (Recommended for Development)**

#### **Step 1: Create Service Account**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select project: `studio-3079792767-5ecbe`
3. Navigate to: **IAM & Admin** → **Service Accounts**
4. Click **"Create Service Account"**
5. Fill in details:
   ```
   Name: sentiheal-storage-service
   Description: Service account for Sentiheal storage operations
   ```
6. Click **"Create and Continue"**

#### **Step 2: Grant Permissions**
Add these roles to your service account:
```
✅ Storage Admin (roles/storage.admin)
✅ Storage Object Admin (roles/storage.objectAdmin)
```

#### **Step 3: Create Key**
1. Click on the created service account
2. Go to **"Keys"** tab
3. Click **"Add Key"** → **"Create new key"**
4. Select **JSON** format
5. Download the key file

#### **Step 4: Add to Project**
1. Save the downloaded JSON file as:
   ```
   /Users/luv/Desktop/DEV/GenAi/google-cloud-key.json
   ```
2. Add to `.gitignore`:
   ```
   google-cloud-key.json
   ```

#### **Step 5: Update Environment Variables**
Add to your `.env.local`:
```bash
GOOGLE_APPLICATION_CREDENTIALS=/Users/luv/Desktop/DEV/GenAi/google-cloud-key.json
```

### **Option 2: Application Default Credentials (Alternative)**

#### **Install Google Cloud CLI:**
```bash
# Install Google Cloud CLI
curl https://sdk.cloud.google.com | bash
exec -l $SHELL

# Initialize and authenticate
gcloud init
gcloud auth application-default login
```

### **Option 3: Environment Variable Method (Quick Fix)**

Add the service account JSON directly to environment variables:
```bash
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"studio-3079792767-5ecbe",...}'
```

## 🛠️ **Quick Implementation**

I'll implement a multi-method authentication approach that tries different credential sources:

### **Enhanced Authentication Flow:**
1. **Environment Variable** (GOOGLE_APPLICATION_CREDENTIALS)
2. **Firebase Service Account** (FIREBASE_SERVICE_ACCOUNT_KEY)
3. **Application Default Credentials** (gcloud auth)
4. **Graceful Fallback** (disable storage if no auth)

## 🧪 **Testing After Setup**

Once you complete the authentication setup:

1. **Restart Development Server:**
   ```bash
   npm run dev -- --port 3002
   ```

2. **Test Storage:**
   - Visit: `http://localhost:3002/mood-tracker`
   - Look for orange "Google Cloud Storage Test" panel
   - Click "Health Check" - should show ✅ Connected

3. **Expected Results:**
   ```
   ✅ Storage Health: {
     "connected": true,
     "bucketExists": true,
     "error": null
   }
   ```

## 📋 **Step-by-Step Instructions**

### **Immediate Action Required:**

1. **Create Service Account** (5 minutes)
   - Go to Google Cloud Console
   - IAM & Admin → Service Accounts
   - Create new service account with Storage Admin role

2. **Download JSON Key** (1 minute)
   - Generate and download JSON key file
   - Save as `google-cloud-key.json` in project root

3. **Update Environment** (1 minute)
   - Add `GOOGLE_APPLICATION_CREDENTIALS` to `.env.local`
   - Restart development server

4. **Test Connection** (1 minute)
   - Use storage test panel to verify connection
   - Should show bucket connected and accessible

## 🔒 **Security Notes**

- **Never commit** service account keys to git
- **Add to .gitignore:** `google-cloud-key.json`
- **Use environment variables** for production
- **Rotate keys regularly** for security

## 🎯 **Expected Outcome**

After completing the setup, your storage test should show:
```
Storage Status:
Connected: ✅
Bucket Exists: ✅
✅ Storage Health: {
  "connected": true,
  "bucketExists": true,
  "error": null
}
```

## 🚀 **Next Steps After Authentication**

Once authenticated, you'll be able to:
- ✅ Upload files to `sentiheal_bkt01`
- ✅ Generate signed URLs for secure access
- ✅ Organize files by user and content type
- ✅ Test file operations through debug panel

**Complete the service account setup above, then test your storage connection!** 🔥
