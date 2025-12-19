/**
 * Test Firebase Storage Upload
 * This script tests if we can upload to Firebase Storage
 */

import { initializeApp } from "firebase/app"
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { readFileSync } from "fs"

const firebaseConfig = {
  apiKey: "AIzaSyCljgAre-aQPxbhl4L0pMny_3PuEkwHf1o",
  authDomain: "a1dryfruits-e5b09.firebaseapp.com",
  projectId: "a1dryfruits-e5b09",
  storageBucket: "a1dryfruits-e5b09.appspot.com",
}

const app = initializeApp(firebaseConfig)
const storage = getStorage(app)

async function testUpload() {
  console.log("🧪 Testing Firebase Storage upload...\n")

  try {
    // Create a small test file
    const testData = Buffer.from("Test upload from admin panel")
    const timestamp = Date.now()
    const storageRef = ref(storage, `test/test-${timestamp}.txt`)

    console.log("📤 Uploading test file...")
    await uploadBytes(storageRef, testData, {
      contentType: "text/plain",
    })

    console.log("✅ Upload successful!")
    
    const downloadURL = await getDownloadURL(storageRef)
    console.log("🔗 Download URL:", downloadURL)
    
    console.log("\n✨ Firebase Storage is working correctly!")
    console.log("You can now upload product images.\n")

  } catch (error) {
    console.error("❌ Upload failed!")
    console.error("Error code:", error.code)
    console.error("Error message:", error.message)
    
    if (error.code === 'storage/unauthorized') {
      console.log("\n🔧 Fix: Update Firebase Storage Rules")
      console.log("Go to: https://console.firebase.google.com/project/a1dryfruits-e5b09/storage/rules")
      console.log("\nSet these rules:")
      console.log(`
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if true;  // For testing, make this more restrictive later
    }
  }
}
      `)
    } else if (error.code === 'storage/quota-exceeded') {
      console.log("\n🔧 Fix: Upgrade Firebase plan or delete old files")
      console.log("Go to: https://console.firebase.google.com/project/a1dryfruits-e5b09/storage")
    } else if (error.message.includes('OR_BACR2_31')) {
      console.log("\n🔧 Fix: Enable billing in Firebase")
      console.log("Go to: https://console.firebase.google.com/project/a1dryfruits-e5b09/settings/general/billing")
    }
    
    process.exit(1)
  }
}

testUpload()
