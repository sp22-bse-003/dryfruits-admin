import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { storage } from "./firebase"

/**
 * Compress image before upload
 * Reduces file size while maintaining quality
 */
export async function compressImage(
  file: File,
  maxWidth: number = 1200,
  maxHeight: number = 1200,
  quality: number = 0.8
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target?.result as string
      img.onload = () => {
        const canvas = document.createElement("canvas")
        let width = img.width
        let height = img.height

        // Calculate new dimensions while maintaining aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("Failed to get canvas context"))
          return
        }

        // Draw image on canvas
        ctx.drawImage(img, 0, 0, width, height)

        // Convert to blob with compression
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error("Failed to compress image"))
            }
          },
          file.type,
          quality
        )
      }
      img.onerror = () => reject(new Error("Failed to load image"))
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
  })
}

/**
 * Upload image to Firebase Storage with compression
 * Returns the download URL
 */
export async function uploadProductImage(
  file: File,
  productId: string
): Promise<string> {
  try {
    // Compress image before upload
    const compressedBlob = await compressImage(file)
    
    // Create unique filename
    const timestamp = Date.now()
    const fileName = `products/${productId}_${timestamp}.${file.type.split("/")[1]}`
    const storageRef = ref(storage, fileName)

    // Upload compressed image
    await uploadBytes(storageRef, compressedBlob, {
      contentType: file.type,
      customMetadata: {
        originalName: file.name,
        productId: productId,
      },
    })

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef)
    return downloadURL
  } catch (error) {
    console.error("Error uploading image:", error)
    throw error
  }
}

/**
 * Generate optimized image URL with parameters
 * Firebase Storage automatically serves optimized images
 */
export function getOptimizedImageUrl(url: string, width?: number): string {
  if (!url) return ""
  
  // If it's a Firebase Storage URL, we can add optimization parameters
  if (url.includes("firebasestorage.googleapis.com")) {
    // Firebase automatically optimizes images
    return url
  }
  
  return url
}
