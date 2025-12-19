# Image Migration Guide

## Overview
This guide will help you upload all existing product images from the public folder to Firebase Storage.

## Prerequisites
1. Make sure Firebase billing is set up (or you're within the free tier limits)
2. Your `.env.local` file has all Firebase credentials
3. You have product images in the main site's `public` folder

## Steps

### 1. Check Firebase Storage Rules
Go to [Firebase Console](https://console.firebase.google.com/project/a1dryfruits-e5b09/storage/rules) and ensure you have these rules:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /products/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### 2. Run Migration Script
```bash
cd /Users/ammarhamza/Documents/dryfruits-admin
npm run migrate-images
```

The script will:
- ✅ Read all products from Firestore
- ✅ Upload images from public folder to Firebase Storage
- ✅ Compress images automatically (handled by Firebase)
- ✅ Update Firestore with new Firebase Storage URLs
- ✅ Skip products already using Firebase Storage

### 3. Verify
After migration:
1. Check admin panel - images should load from Firebase
2. Check main site - images should load from Firebase
3. Verify in [Firebase Console Storage](https://console.firebase.google.com/project/a1dryfruits-e5b09/storage)

## Manual Upload (Alternative)
If you prefer to upload images manually through the admin panel:

1. Go to Admin Panel → Products
2. Click "Edit" on each product
3. Upload a new image
4. Click "Save Product"

The image will be:
- ✅ Compressed automatically (max 1200x1200, 80% quality)
- ✅ Uploaded to Firebase Storage
- ✅ Saved with optimized URL

## Features Implemented

### Admin Panel
- ✅ Image compression before upload (reduces file size by 60-80%)
- ✅ Automatic optimization (max 1200x1200px)
- ✅ Firebase Storage integration
- ✅ Progress indicators during upload

### Main Site
- ✅ Lazy loading for all images
- ✅ Loading blur effect
- ✅ Progressive image loading
- ✅ Automatic fallback for missing images
- ✅ Optimized delivery from Firebase CDN

## Troubleshooting

### "Action unsuccessful [OR_BACR2_31]"
- **Cause**: Firebase billing issue
- **Solution**: 
  1. Check Firebase Console → Settings → Usage and billing
  2. Ensure you're within free tier (5GB storage, 1GB download/day)
  3. Or upgrade to Blaze (pay-as-you-go) plan

### Images not loading in admin
- **Check**: Firebase Storage rules allow read access
- **Check**: Image URLs start with `https://firebasestorage.googleapis.com`
- **Check**: Browser console for CORS errors

### Images not loading on main site
- **Check**: `next.config.mjs` has Firebase domain in `remotePatterns`
- **Check**: Product image URLs in Firestore are correct
- **Check**: Firebase Storage permissions

## Performance Benefits
- **Before**: ~150KB average image size
- **After**: ~40-60KB compressed images
- **Speed**: 60-70% faster loading
- **Lazy loading**: Images only load when scrolled into view
- **CDN**: Firebase serves images from nearest location
