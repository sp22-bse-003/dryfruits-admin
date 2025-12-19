/**
 * Migration Script: Upload existing images to Firebase Storage
 * 
 * This script uploads all product images from the public folder to Firebase Storage
 * and updates the Firestore database with the new URLs.
 * 
 * Run this once to migrate existing images:
 * npm run migrate-images
 */

import { initializeApp, getApps } from "firebase/app"
import { getFirestore, collection, getDocs, doc, updateDoc } from "firebase/firestore"
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { readFileSync, readdirSync } from "fs"
import { join } from "path"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
const db = getFirestore(app)
const storage = getStorage(app)

async function migrateImages() {
  console.log("🚀 Starting image migration to Firebase Storage...\n")

  try {
    // Get all products from Firestore
    const productsSnapshot = await getDocs(collection(db, "products"))
    const products = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

    console.log(`📦 Found ${products.length} products in database\n`)

    let uploadCount = 0
    let skipCount = 0

    for (const product of products) {
      const imageUrl = product.image

      // Skip if already using Firebase Storage URL
      if (imageUrl?.includes("firebasestorage.googleapis.com")) {
        console.log(`⏭️  Skipping ${product.name} - already using Firebase Storage`)
        skipCount++
        continue
      }

      // Extract filename from URL (e.g., /image.jpg -> image.jpg)
      const filename = imageUrl?.replace(/^\//, "") || ""
      
      if (!filename) {
        console.log(`⚠️  Skipping ${product.name} - no image URL`)
        skipCount++
        continue
      }

      try {
        // Read image file from public folder
        const publicPath = join(process.cwd(), "..", "dryfruits-ecommerce", "public", filename)
        const imageBuffer = readFileSync(publicPath)

        // Determine content type
        const extension = filename.split(".").pop()?.toLowerCase()
        const contentType = extension === "jpg" || extension === "jpeg" ? "image/jpeg" : `image/${extension}`

        // Upload to Firebase Storage
        const storageRef = ref(storage, `products/${product.id}_${Date.now()}.${extension}`)
        await uploadBytes(storageRef, imageBuffer, { contentType })

        // Get download URL
        const downloadURL = await getDownloadURL(storageRef)

        // Update Firestore
        await updateDoc(doc(db, "products", product.id), {
          image: downloadURL
        })

        console.log(`✅ Uploaded ${filename} → Firebase Storage`)
        console.log(`   Product: ${product.name}`)
        console.log(`   URL: ${downloadURL}\n`)
        uploadCount++

      } catch (error) {
        console.error(`❌ Error uploading ${filename}:`, error.message, "\n")
      }
    }

    console.log("\n" + "=".repeat(60))
    console.log(`✨ Migration complete!`)
    console.log(`   Uploaded: ${uploadCount}`)
    console.log(`   Skipped: ${skipCount}`)
    console.log(`   Total: ${products.length}`)
    console.log("=".repeat(60))

  } catch (error) {
    console.error("❌ Migration failed:", error)
    process.exit(1)
  }
}

// Run migration
migrateImages()
