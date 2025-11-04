# Firebase Permission Denied Error - Troubleshooting Guide

## Error
```
Error: Permission denied
    at http://localhost:3002/_next/static/chunks/node_modules_%40firebase_database_dist_index_esm2017_5cb37f30.js:9997:31
    at async handleMoodSave
```

## Possible Causes & Solutions

### 1. **Authentication State Issues**
The user might not be properly authenticated when trying to save data.

**Check:**
- Look at the AuthDebug component on the mood tracker page
- Verify user is authenticated (not null)
- Check if user.uid exists

### 2. **Database Rules Not Applied**
The Firebase Realtime Database rules might not be deployed or active.

**Solutions:**
```bash
# Deploy database rules
firebase deploy --only database

# Or if using emulator, make sure rules are loaded
firebase emulators:start --only database
```

### 3. **Anonymous User Permissions**
If using anonymous authentication, ensure the rules allow anonymous users.

**Current Rules (should work):**
```json
{
  "rules": {
    "journal_entries": {
      "$entryId": {
        ".read": "auth != null && data.child('userId').val() === auth.uid",
        ".write": "auth != null && (!data.exists() || data.child('userId').val() === auth.uid) && (!newData.exists() || newData.child('userId').val() === auth.uid)"
      }
    }
  }
}
```

### 4. **Firebase Project Configuration**
Verify the Firebase project is correctly configured.

**Check:**
- `.env.local` has correct Firebase config
- Firebase project has Realtime Database enabled
- Database is in the correct region

### 5. **Network/CORS Issues**
Sometimes localhost can have CORS issues with Firebase.

**Solutions:**
- Try using `127.0.0.1:3002` instead of `localhost:3002`
- Clear browser cache and cookies
- Try in incognito mode

### 6. **Firebase SDK Version Issues**
Ensure compatible Firebase SDK versions.

**Check package.json:**
```json
{
  "firebase": "^11.9.1"
}
```

## Debugging Steps

1. **Check Authentication:**
   - Open browser console on mood tracker page
   - Look at AuthDebug component output
   - Verify user.uid is present

2. **Test Database Connection:**
   - Use the FirebaseTest component on the page
   - Click "Test Firebase Connection"
   - Check which operations fail

3. **Check Browser Console:**
   - Look for detailed error messages
   - Check Network tab for failed requests
   - Look for CORS errors

4. **Verify Database Rules:**
   ```bash
   firebase database:get / --project your-project-id
   ```

## Quick Fixes to Try

1. **Force Re-authentication:**
   ```javascript
   // In browser console
   firebase.auth().signOut().then(() => {
     window.location.reload();
   });
   ```

2. **Clear Firebase Cache:**
   ```javascript
   // In browser console
   localStorage.clear();
   sessionStorage.clear();
   ```

3. **Check if using emulator:**
   - If using Firebase emulator, ensure it's running
   - Check if app is connecting to emulator vs production

## Enhanced Error Handling Added

The mood check-in component now includes:
- Detailed authentication checks
- Database connection testing
- Comprehensive error logging
- User-friendly error messages

Check the browser console for detailed logs when the error occurs.
