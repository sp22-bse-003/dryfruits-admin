"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth, db, storage } from "@/lib/firebase"
import { onAuthStateChanged } from "firebase/auth"
import { collection, getDocs, doc, setDoc, deleteDoc } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RichTextEditor } from "@/components/rich-text-editor"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2, Package, Upload, Sparkles, Loader2 } from "lucide-react"
import type { Product } from "@/lib/products"
import Image from "next/image"
import { generateProductContent, generateImageAltText, generateProductFAQs, generateProductSchema } from "@/lib/ai-generator"

export default function AdminProducts() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<Product[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user || user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        router.push("/login")
        return
      }

      await fetchProducts()
      setLoading(false)
    })

    return () => unsubscribe()
  }, [router])

  const fetchProducts = async () => {
    try {
      const productsSnap = await getDocs(collection(db, "products"))
      const prods = productsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[]
      setProducts(prods)
    } catch (error) {
      console.error("Error fetching products:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    try {
      await deleteDoc(doc(db, "products", id))
      setProducts(products.filter((p) => p.id !== id))
    } catch (error) {
      console.error("Error deleting product:", error)
      alert("Failed to delete product")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <AdminSidebar>
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Products</h1>
            <p className="text-muted-foreground mt-1">
              Manage your product inventory ({products.length} products)
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingProduct(null)
              setShowForm(true)
            }}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>

        {showForm && (
          <ProductForm
            product={editingProduct}
            onClose={() => {
              setShowForm(false)
              setEditingProduct(null)
            }}
            onSave={async () => {
              await fetchProducts()
              setShowForm(false)
              setEditingProduct(null)
            }}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden">
              <div className="relative h-48 bg-muted">
                <Image
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-contain p-4"
                />
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-2">{product.weight}</p>
                <p className="text-xl font-bold text-primary mb-4">
                  Rs. {product.price.toLocaleString()}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setEditingProduct(product)
                      setShowForm(true)
                    }}
                  >
                    <Pencil className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(product.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {products.length === 0 && !showForm && (
          <Card className="p-12">
            <div className="text-center">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No products yet</h3>
              <p className="text-muted-foreground mb-4">
                Get started by adding your first product
              </p>
              <Button onClick={() => setShowForm(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Your First Product
              </Button>
            </div>
          </Card>
        )}
      </div>
    </AdminSidebar>
  )
}

function ProductForm({
  product,
  onClose,
  onSave,
}: {
  product: Product | null
  onClose: () => void
  onSave: () => void
}) {
  const [formData, setFormData] = useState({
    id: product?.id || "",
    name: product?.name || "",
    price: product?.price || 0,
    weight: product?.weight || "",
    image: product?.image || "",
    imageAlt: product?.imageAlt || "",
    description: product?.description || "",
    metaTitle: product?.meta?.title || "",
    metaDescription: product?.meta?.description || "",
    metaKeywords: product?.meta?.keywords?.join(", ") || "",
    ogImage: product?.meta?.ogImage || "",
    faqs: product?.faqs || [],
    schema: product?.schema || "",
    inStock: product?.inStock !== undefined ? product.inStock : true,
    stockQuantity: product?.stockQuantity || 0,
  })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>(product?.image || "")
  const [generatingAI, setGeneratingAI] = useState(false)
  const [generatingExtra, setGeneratingExtra] = useState<string | null>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleGenerateAIContent = async () => {
    if (!formData.name) {
      alert('Please enter a product name first')
      return
    }

    setGeneratingAI(true)
    try {
      const content = await generateProductContent({
        productName: formData.name,
        weight: formData.weight,
        price: formData.price,
      })

      console.log('Generated Content:', content) // Debug
      console.log('Keywords Array:', content.keywords) // Debug
      console.log('Keywords String:', content.keywords.join(', ')) // Debug

      const keywordsString = content.keywords.join(', ')
      
      setFormData(prev => ({
        ...prev,
        metaTitle: content.metaTitle,
        description: content.description,
        metaDescription: content.metaDescription,
        metaKeywords: keywordsString,
      }))

      console.log('Keywords set to:', keywordsString) // Debug
      console.log('Meta Title set to:', content.metaTitle) // Debug

      alert('✨ AI content generated successfully!')
    } catch (error: any) {
      console.error('Error generating AI content:', error)
      alert(`Failed to generate AI content: ${error.message || 'Please try again.'}\n\nMake sure you have added OPENAI_API_KEY to .env.local`)
    } finally {
      setGeneratingAI(false)
    }
  }

  const handleGenerateAltText = async () => {
    if (!formData.name) {
      alert('Please fill in Product Name first')
      return
    }

    setGeneratingExtra('alt')
    try {
      const altText = await generateImageAltText(formData.name, formData.weight)
      setFormData(prev => ({
        ...prev,
        imageAlt: altText,
      }))
      alert('✨ Alt text generated!')
    } catch (error: any) {
      console.error('Error generating alt text:', error)
      alert(`Failed to generate alt text: ${error.message}`)
    } finally {
      setGeneratingExtra(null)
    }
  }

  const handleGenerateFAQs = async () => {
    if (!formData.name) {
      alert('Please fill in Product Name first')
      return
    }

    setGeneratingExtra('faqs')
    try {
      const faqs = await generateProductFAQs({
        productName: formData.name,
        weight: formData.weight,
        price: formData.price,
        description: formData.description,
      })
      setFormData(prev => ({
        ...prev,
        faqs: faqs,
      }))
      alert('✨ FAQs generated!')
    } catch (error: any) {
      console.error('Error generating FAQs:', error)
      alert(`Failed to generate FAQs: ${error.message}`)
    } finally {
      setGeneratingExtra(null)
    }
  }

  const handleGenerateSchema = async () => {
    if (!formData.name || !formData.price) {
      alert('Please fill in Product Name and Price first')
      return
    }

    setGeneratingExtra('schema')
    try {
      const schema = await generateProductSchema({
        productName: formData.name,
        description: formData.description,
        price: formData.price,
        image: formData.image || imagePreview,
        inStock: formData.inStock,
      })
      setFormData(prev => ({
        ...prev,
        schema: schema,
      }))
      alert('✨ Schema markup generated!')
    } catch (error: any) {
      console.error('Error generating schema:', error)
      alert(`Failed to generate schema: ${error.message}`)
    } finally {
      setGeneratingExtra(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      let imageUrl = formData.image

      // Upload image to Firebase Storage if a new file is selected
      if (imageFile) {
        setUploading(true)
        const storageRef = ref(storage, `products/${formData.id || Date.now()}-${imageFile.name}`)
        await uploadBytes(storageRef, imageFile)
        imageUrl = await getDownloadURL(storageRef)
        setUploading(false)
      }

      const slug = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim()

      await setDoc(doc(db, "products", formData.id || Date.now().toString()), {
        name: formData.name,
        slug,
        price: Number(formData.price),
        weight: formData.weight,
        image: imageUrl,
        imageAlt: formData.imageAlt,
        description: formData.description,
        rating: product?.rating || 0,
        reviewCount: product?.reviewCount || 0,
        reviews: product?.reviews || [],
        meta: {
          title: formData.metaTitle,
          description: formData.metaDescription,
          keywords: formData.metaKeywords.split(",").map(k => k.trim()).filter(k => k),
          ogImage: formData.ogImage || imageUrl,
        },
        faqs: formData.faqs,
        schema: formData.schema,
        inStock: formData.inStock,
        stockQuantity: Number(formData.stockQuantity),
      })

      onSave()
    } catch (error) {
      console.error("Error saving product:", error)
      alert("Failed to save product")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="mb-8 border-slate-200 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-white">
        <CardTitle className="text-2xl font-bold text-slate-900">
          {product ? "Edit Product" : "Add New Product"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          {/* Image Upload Section */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-900">Product Image</label>
            <div className="flex gap-4 items-start">
              {imagePreview && (
                <div className="relative w-40 h-40 border-2 border-indigo-200 rounded-lg overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 shadow-md">
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    fill
                    className="object-contain p-3"
                    unoptimized
                  />
                </div>
              )}
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="inline-flex items-center gap-2 px-6 py-3 border-2 border-indigo-300 rounded-lg cursor-pointer hover:bg-indigo-50 text-indigo-700 font-semibold transition-all hover:shadow-md"
                >
                  <Upload className="h-5 w-5" />
                  {imageFile ? imageFile.name : "Choose Image"}
                </label>
                <p className="text-sm text-slate-600 mt-3 font-medium">
                  📸 Upload a product image (will be stored in Firebase Storage)
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Recommended: JPG, PNG or WebP format, max 5MB
                </p>
              </div>
            </div>
            {/* Alt Text Field */}
            <div className="mt-3">
              <label className="text-sm font-bold text-slate-900">Image Alt Text (SEO)</label>
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={formData.imageAlt}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageAlt: e.target.value }))}
                  className="flex-1 border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  placeholder="Descriptive alt text for the image"
                />
                <Button
                  type="button"
                  onClick={handleGenerateAltText}
                  disabled={generatingExtra === 'alt'}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 gap-2"
                >
                  {generatingExtra === 'alt' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Alt text helps visually impaired users and improves SEO
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-900">Product ID</label>
              <input
                type="text"
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                placeholder="unique-product-id"
                required
                disabled={!!product}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-900">Product Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-900">Price (Rs)</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-900">Weight</label>
              <input
                type="text"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                placeholder="500g"
                required
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-900">Description</label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateAIContent}
                  disabled={generatingAI || !formData.name}
                  className="border-2 border-purple-300 text-purple-700 hover:bg-purple-50 font-semibold gap-2"
                >
                  {generatingAI ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate with AI
                    </>
                  )}
                </Button>
              </div>
              <RichTextEditor
                value={formData.description}
                onChange={(value) => setFormData(prev => ({ ...prev, description: value }))}
              />
              <p className="text-xs text-slate-500">💡 Click "Generate with AI" to auto-create description, meta description, and keywords</p>
            </div>

            {/* Meta Information Section */}
            <div className="md:col-span-2 space-y-4 border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
              <h3 className="text-lg font-bold text-blue-900">SEO & Meta Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-900">Meta Title</label>
                  <input
                    type="text"
                    value={formData.metaTitle}
                    onChange={(e) => setFormData(prev => ({ ...prev, metaTitle: e.target.value }))}
                    className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                    placeholder="SEO title for search engines"
                  />
                  <p className="text-xs text-slate-500">Used in search engine results (50-60 characters)</p>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-900">OG Image URL</label>
                  <input
                    type="text"
                    value={formData.ogImage}
                    onChange={(e) => setFormData(prev => ({ ...prev, ogImage: e.target.value }))}
                    className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                    placeholder="Leave empty to use product image"
                  />
                  <p className="text-xs text-slate-500">Social media share image (optional)</p>
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-slate-900">Meta Description</label>
                  <textarea
                    value={formData.metaDescription}
                    onChange={(e) => setFormData(prev => ({ ...prev, metaDescription: e.target.value }))}
                    className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                    rows={2}
                    placeholder="Brief description for search engines"
                  />
                  <p className="text-xs text-slate-500">Used in search results (150-160 characters)</p>
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-slate-900">Meta Keywords</label>
                  <input
                    type="text"
                    value={formData.metaKeywords}
                    onChange={(e) => setFormData(prev => ({ ...prev, metaKeywords: e.target.value }))}
                    className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                    placeholder="keyword1, keyword2, keyword3"
                  />
                  <p className="text-xs text-slate-500">Comma-separated keywords for SEO (auto-filled by AI generator)</p>
                </div>
              </div>
            </div>

            {/* FAQs Section */}
            <div className="md:col-span-2 space-y-4 border-2 border-yellow-200 rounded-lg p-4 bg-yellow-50">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-yellow-900">Product FAQs (SEO)</h3>
                <Button
                  type="button"
                  onClick={handleGenerateFAQs}
                  disabled={generatingExtra === 'faqs'}
                  className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 gap-2"
                  size="sm"
                >
                  {generatingExtra === 'faqs' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate FAQs
                    </>
                  )}
                </Button>
              </div>
              
              {formData.faqs && formData.faqs.length > 0 ? (
                <div className="space-y-3">
                  {formData.faqs.map((faq, index) => (
                    <div key={index} className="bg-white p-3 rounded-lg border border-yellow-300">
                      <p className="font-bold text-slate-900 text-sm mb-1">Q: {faq.question}</p>
                      <p className="text-slate-700 text-sm">A: {faq.answer}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-600">No FAQs generated yet. Click "Generate FAQs" to create them.</p>
              )}
            </div>

            {/* Schema Markup Section */}
            <div className="md:col-span-2 space-y-4 border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-blue-900">Schema Markup (JSON-LD)</h3>
                <Button
                  type="button"
                  onClick={handleGenerateSchema}
                  disabled={generatingExtra === 'schema'}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 gap-2"
                  size="sm"
                >
                  {generatingExtra === 'schema' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Schema
                    </>
                  )}
                </Button>
              </div>
              
              {formData.schema ? (
                <textarea
                  value={formData.schema}
                  onChange={(e) => setFormData(prev => ({ ...prev, schema: e.target.value }))}
                  className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                  rows={8}
                  placeholder="Schema markup JSON-LD will appear here"
                />
              ) : (
                <p className="text-sm text-slate-600">No schema generated yet. Click "Generate Schema" to create structured data.</p>
              )}
              <p className="text-xs text-slate-500">Schema markup helps search engines understand your product better</p>
            </div>

            {/* Stock Management Section */}
            <div className="md:col-span-2 space-y-4 border-2 border-green-200 rounded-lg p-4 bg-green-50">
              <h3 className="text-lg font-bold text-green-900">Stock & Inventory</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-900">Stock Status</label>
                  <select
                    value={formData.inStock ? "in-stock" : "out-of-stock"}
                    onChange={(e) => setFormData({ ...formData, inStock: e.target.value === "in-stock" })}
                    className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 font-medium"
                  >
                    <option value="in-stock">In Stock</option>
                    <option value="out-of-stock">Out of Stock</option>
                  </select>
                  <p className="text-xs text-slate-500">Product availability status</p>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-900">Stock Quantity</label>
                  <input
                    type="number"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })}
                    className="w-full border-2 border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 font-medium"
                    placeholder="0"
                    min="0"
                  />
                  <p className="text-xs text-slate-500">Available units in inventory</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} className="border-2 border-slate-300 font-semibold">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={saving || uploading}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg font-semibold px-6"
            >
              {uploading ? "📤 Uploading..." : saving ? "💾 Saving..." : "✓ Save Product"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
