"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase"
import { onAuthStateChanged } from "firebase/auth"
import { collection, getDocs, doc, updateDoc } from "firebase/firestore"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Package, Truck, CheckCircle2, X, MapPin, Phone, Mail, User, Calendar, CreditCard, FileText, Hash } from "lucide-react"

interface Order {
  id: string
  userId: string
  items: Array<{
    productId: string
    name: string
    price: number
    quantity: number
    image?: string
    weight?: string
  }>
  total: number
  subtotal?: number
  deliveryFee?: number
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  createdAt: any
  updatedAt?: any
  customerEmail?: string
  customerName?: string
  customerPhone?: string
  // Support both formats
  customer?: {
    name?: string
    phone?: string
    email?: string
    address?: string
    city?: string
    notes?: string
  }
  shippingAddress?: string | {
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
    fullAddress?: string
  }
  billingAddress?: {
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
    fullAddress?: string
  }
  paymentMethod?: string
  paymentStatus?: "pending" | "paid" | "failed" | "refunded"
  transactionId?: string
  bankName?: string
  accountNumber?: string
  isApproved?: boolean
  approvedAt?: any
  approvedBy?: string
  notes?: string
  trackingNumber?: string
  shippingCost?: number
  tax?: number
  discount?: number
}

export default function AdminOrders() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [filter, setFilter] = useState<string>("all")

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user || user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        router.push("/login")
        return
      }

      await fetchOrders()
      setLoading(false)
    })

    return () => unsubscribe()
  }, [router])

  const fetchOrders = async () => {
    try {
      const ordersSnap = await getDocs(collection(db, "orders"))
      const ords = ordersSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Order[]
      
      // Debug: Log the first order to see its structure
      if (ords.length > 0) {
        console.log("Sample Order Data:", ords[0])
        console.log("Shipping Address Type:", typeof ords[0].shippingAddress)
        console.log("Shipping Address Value:", ords[0].shippingAddress)
      }
      
      setOrders(ords.sort((a, b) => b.createdAt - a.createdAt))
    } catch (error) {
      console.error("Error fetching orders:", error)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: newStatus,
      })
      setOrders(
        orders.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      )
    } catch (error) {
      console.error("Error updating order:", error)
      alert("Failed to update order status")
    }
  }

  const approveOrder = async (orderId: string) => {
    try {
      const currentUser = auth.currentUser
      await updateDoc(doc(db, "orders", orderId), {
        isApproved: true,
        approvedAt: new Date(),
        approvedBy: currentUser?.email || "admin",
        paymentStatus: "paid"
      })
      setOrders(
        orders.map((order) =>
          order.id === orderId ? { ...order, isApproved: true, approvedAt: new Date(), approvedBy: currentUser?.email || "admin", paymentStatus: "paid" } : order
        )
      )
      alert("Order approved successfully!")
    } catch (error) {
      console.error("Error approving order:", error)
      alert("Failed to approve order")
    }
  }

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500"
      case "processing":
        return "bg-blue-500"
      case "shipped":
        return "bg-purple-500"
      case "delivered":
        return "bg-green-500"
      case "cancelled":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return <ShoppingCart className="h-4 w-4" />
      case "processing":
        return <Package className="h-4 w-4" />
      case "shipped":
        return <Truck className="h-4 w-4" />
      case "delivered":
        return <CheckCircle2 className="h-4 w-4" />
      case "cancelled":
        return <X className="h-4 w-4" />
      default:
        return null
    }
  }

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A"
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return new Intl.DateTimeFormat('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  const filteredOrders =
    filter === "all" 
      ? orders 
      : filter === "unapproved"
      ? orders.filter((order) => !order.isApproved && order.paymentMethod && !order.paymentMethod.toLowerCase().includes('cod'))
      : orders.filter((order) => order.status === filter)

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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Orders</h1>
          <p className="text-slate-600 mt-2 text-lg font-medium">
            Manage customer orders ({orders.length} total)
          </p>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            className={filter === "all" ? "bg-indigo-600 hover:bg-indigo-700 font-semibold shadow-md" : "border-2 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"}
          >
            All Orders
          </Button>
          <Button
            variant={filter === "unapproved" ? "default" : "outline"}
            onClick={() => setFilter("unapproved")}
            className={filter === "unapproved" ? "bg-orange-600 hover:bg-orange-700 font-semibold shadow-md" : "border-2 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"}
          >
            Needs Approval
          </Button>
          <Button
            variant={filter === "pending" ? "default" : "outline"}
            onClick={() => setFilter("pending")}
            className={filter === "pending" ? "bg-yellow-500 hover:bg-yellow-600 font-semibold shadow-md" : "border-2 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"}
          >
            Pending
          </Button>
          <Button
            variant={filter === "processing" ? "default" : "outline"}
            onClick={() => setFilter("processing")}
            className={filter === "processing" ? "bg-blue-500 hover:bg-blue-600 font-semibold shadow-md" : "border-2 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"}
          >
            Processing
          </Button>
          <Button
            variant={filter === "shipped" ? "default" : "outline"}
            onClick={() => setFilter("shipped")}
            className={filter === "shipped" ? "bg-purple-500 hover:bg-purple-600 font-semibold shadow-md" : "border-2 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"}
          >
            Shipped
          </Button>
          <Button
            variant={filter === "delivered" ? "default" : "outline"}
            onClick={() => setFilter("delivered")}
            className={filter === "delivered" ? "bg-green-500 hover:bg-green-600 font-semibold shadow-md" : "border-2 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"}
          >
            Delivered
          </Button>
          <Button
            variant={filter === "cancelled" ? "default" : "outline"}
            onClick={() => setFilter("cancelled")}
            className={filter === "cancelled" ? "bg-red-500 hover:bg-red-600 font-semibold shadow-md" : "border-2 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"}
          >
            Cancelled
          </Button>
        </div>

        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card key={order.id} className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-slate-900">Order #{order.id.slice(0, 8)}</CardTitle>
                    <p className="text-sm text-slate-600 mt-1 font-medium">
                      {order.customerEmail || "No email"}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={`${getStatusColor(order.status)} text-white font-semibold px-3 py-1 text-sm`}>
                      <span className="flex items-center gap-1">
                        {getStatusIcon(order.status)}
                        {order.status.toUpperCase()}
                      </span>
                    </Badge>
                    {/* Show approval needed badge */}
                    {order.paymentMethod && !order.paymentMethod.toLowerCase().includes('cod') && !order.paymentMethod.toLowerCase().includes('cash') && !order.isApproved && (
                      <Badge className="bg-orange-600 text-white font-semibold px-3 py-1 text-xs animate-pulse">
                        ⚠️ NEEDS APPROVAL
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Customer Information */}
                  <div className="lg:col-span-1 space-y-4">
                    <h4 className="font-bold text-slate-900 text-lg border-b-2 border-indigo-200 pb-2">Customer Details</h4>
                    
                    {(order.customerName || order.customer?.name) && (
                      <div className="flex items-start gap-2">
                        <User className="h-4 w-4 text-indigo-600 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-500">Name</p>
                          <p className="font-medium text-slate-900">{order.customer?.name || order.customerName}</p>
                        </div>
                      </div>
                    )}
                    
                    {(order.customerEmail || order.customer?.email) && (
                      <div className="flex items-start gap-2">
                        <Mail className="h-4 w-4 text-indigo-600 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-500">Email</p>
                          <p className="font-medium text-slate-900 text-sm break-all">{order.customer?.email || order.customerEmail}</p>
                        </div>
                      </div>
                    )}
                    
                    {(order.customerPhone || order.customer?.phone) && (
                      <div className="flex items-start gap-2">
                        <Phone className="h-4 w-4 text-indigo-600 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-500">Phone</p>
                          <p className="font-medium text-slate-900">{order.customer?.phone || order.customerPhone}</p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-start gap-2">
                      <Calendar className="h-4 w-4 text-indigo-600 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Order Date</p>
                        <p className="font-medium text-slate-900">{formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    
                    {order.paymentMethod && (
                      <div className="flex items-start gap-2">
                        <CreditCard className="h-4 w-4 text-indigo-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-xs text-slate-500">Payment Method</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={`
                              ${order.paymentMethod.toLowerCase().includes('cod') || order.paymentMethod.toLowerCase().includes('cash') ? 'bg-green-600' : ''}
                              ${order.paymentMethod.toLowerCase().includes('bank') || order.paymentMethod.toLowerCase().includes('transfer') ? 'bg-blue-600' : ''}
                              ${order.paymentMethod.toLowerCase().includes('easypaisa') || order.paymentMethod.toLowerCase().includes('easy paisa') ? 'bg-purple-600' : ''}
                              ${!order.paymentMethod.toLowerCase().includes('cod') && !order.paymentMethod.toLowerCase().includes('bank') && !order.paymentMethod.toLowerCase().includes('easypaisa') && !order.paymentMethod.toLowerCase().includes('cash') && !order.paymentMethod.toLowerCase().includes('transfer') && !order.paymentMethod.toLowerCase().includes('easy paisa') ? 'bg-slate-600' : ''}
                            `}>
                              {order.paymentMethod}
                            </Badge>
                            {order.paymentStatus && (
                              <Badge className={`
                                ${order.paymentStatus === 'paid' ? 'bg-green-500' : ''}
                                ${order.paymentStatus === 'pending' ? 'bg-yellow-500' : ''}
                                ${order.paymentStatus === 'failed' ? 'bg-red-500' : ''}
                                ${order.paymentStatus === 'refunded' ? 'bg-orange-500' : ''}
                              `}>
                                {order.paymentStatus}
                              </Badge>
                            )}
                          </div>
                          
                          {/* Approval Status for Bank Transfer/EasyPaisa */}
                          {order.paymentMethod && !order.paymentMethod.toLowerCase().includes('cod') && !order.paymentMethod.toLowerCase().includes('cash') && (
                            <div className="mt-3 p-3 rounded-lg border-2 border-slate-200">
                              {order.isApproved ? (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                                    <span className="font-semibold text-green-700">Payment Verified ✓</span>
                                  </div>
                                  {order.approvedAt && (
                                    <p className="text-xs text-slate-600 ml-7">
                                      Approved on {formatDate(order.approvedAt)}
                                    </p>
                                  )}
                                  {order.approvedBy && (
                                    <p className="text-xs text-slate-600 ml-7">
                                      By: {order.approvedBy}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <div className="h-5 w-5 rounded-full border-2 border-orange-500 flex items-center justify-center">
                                      <div className="h-2 w-2 bg-orange-500 rounded-full animate-pulse" />
                                    </div>
                                    <span className="font-semibold text-orange-700">Awaiting Verification</span>
                                  </div>
                                  <Button
                                    size="sm"
                                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold shadow-md"
                                    onClick={() => approveOrder(order.id)}
                                  >
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Approve Payment
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}
                          
                          {/* Transaction ID for bank transfers and EasyPaisa */}
                          {order.transactionId && (
                            <div className="mt-2 p-2 bg-slate-100 rounded-lg">
                              <p className="text-xs text-slate-500 mb-1">Transaction ID</p>
                              <p className="font-mono text-sm font-semibold text-slate-900 break-all">{order.transactionId}</p>
                            </div>
                          )}
                          
                          {/* Bank details if available */}
                          {(order.bankName || order.accountNumber) && (
                            <div className="mt-2 space-y-1 text-xs">
                              {order.bankName && (
                                <p className="text-slate-600">Bank: <span className="font-medium text-slate-900">{order.bankName}</span></p>
                              )}
                              {order.accountNumber && (
                                <p className="text-slate-600">Account: <span className="font-mono text-slate-900">{order.accountNumber}</span></p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {order.trackingNumber && (
                      <div className="flex items-start gap-2">
                        <Hash className="h-4 w-4 text-indigo-600 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-500">Tracking Number</p>
                          <p className="font-mono font-medium text-slate-900">{order.trackingNumber}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Shipping Address */}
                  <div className="lg:col-span-1 space-y-4">
                    <h4 className="font-bold text-slate-900 text-lg border-b-2 border-green-200 pb-2">Shipping Address</h4>
                    
                    {(order.shippingAddress || order.customer?.address) ? (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm">
                          {/* Handle customer.address format (from your actual data) */}
                          {order.customer?.address ? (
                            <div className="space-y-1">
                              <p className="font-medium text-slate-900">{order.customer.address}</p>
                              {order.customer.city && (
                                <p className="text-slate-700 font-medium">{order.customer.city}</p>
                              )}
                            </div>
                          ) : typeof order.shippingAddress === 'string' ? (
                            <p className="font-medium text-slate-900 whitespace-pre-wrap">{order.shippingAddress}</p>
                          ) : order.shippingAddress?.fullAddress ? (
                            <p className="font-medium text-slate-900 whitespace-pre-wrap">{order.shippingAddress.fullAddress}</p>
                          ) : (
                            <div className="space-y-0.5">
                              {order.shippingAddress?.street && <p className="font-medium text-slate-900">{order.shippingAddress.street}</p>}
                              {order.shippingAddress?.city && <p className="text-slate-700">{order.shippingAddress.city}{order.shippingAddress.state && `, ${order.shippingAddress.state}`}</p>}
                              {!order.shippingAddress?.city && order.shippingAddress?.state && <p className="text-slate-700">{order.shippingAddress.state}</p>}
                              {order.shippingAddress?.zipCode && <p className="text-slate-700">{order.shippingAddress.zipCode}</p>}
                              {order.shippingAddress?.country && <p className="text-slate-700 font-medium">{order.shippingAddress.country}</p>}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-red-900 font-bold mb-1">⚠️ No shipping address provided</p>
                            <p className="text-red-700 text-xs">
                              This order was created without a shipping address. Please contact the customer to get their delivery address.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Show customer notes if available */}
                    {order.customer?.notes && (
                      <div className="mt-4 bg-amber-50 border-2 border-amber-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <FileText className="h-4 w-4 text-amber-600 mt-0.5" />
                          <div>
                            <p className="text-xs text-amber-700 font-semibold">Customer Notes</p>
                            <p className="font-medium text-amber-900 text-sm mt-1">{order.customer.notes}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Order Items & Total */}
                  <div className="lg:col-span-1 space-y-4">
                    <h4 className="font-bold text-slate-900 text-lg border-b-2 border-purple-200 pb-2">Order Items</h4>
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm py-2 border-b border-slate-100">
                          <div>
                            <p className="font-medium text-slate-900">{item.name}</p>
                            <p className="text-xs text-slate-500">
                              Qty: {item.quantity} {item.weight && `× ${item.weight}`}
                            </p>
                          </div>
                          <span className="font-bold text-slate-900">
                            Rs. {(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="space-y-1 pt-2">
                      {order.subtotal && order.subtotal !== order.total && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Subtotal:</span>
                          <span className="font-medium">Rs. {order.subtotal.toLocaleString()}</span>
                        </div>
                      )}
                      {order.shippingCost && order.shippingCost > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Shipping:</span>
                          <span className="font-medium">Rs. {order.shippingCost.toLocaleString()}</span>
                        </div>
                      )}
                      {order.tax && order.tax > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Tax:</span>
                          <span className="font-medium">Rs. {order.tax.toLocaleString()}</span>
                        </div>
                      )}
                      {order.discount && order.discount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                          <span>Discount:</span>
                          <span className="font-medium">-Rs. {order.discount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold pt-2 border-t-2 border-slate-200 text-lg">
                        <span className="text-slate-900">Total:</span>
                        <span className="text-indigo-600">Rs. {order.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-6 mt-6 border-t-2 border-slate-200 flex-wrap">
                  {order.status !== "pending" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-2 border-yellow-300 text-yellow-700 hover:bg-yellow-50 font-semibold"
                      onClick={() => updateOrderStatus(order.id, "pending")}
                    >
                      Mark Pending
                    </Button>
                  )}
                  {order.status !== "processing" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-2 border-blue-300 text-blue-700 hover:bg-blue-50 font-semibold"
                      onClick={() => updateOrderStatus(order.id, "processing")}
                    >
                      Mark Processing
                    </Button>
                  )}
                  {order.status !== "shipped" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-2 border-purple-300 text-purple-700 hover:bg-purple-50 font-semibold"
                      onClick={() => updateOrderStatus(order.id, "shipped")}
                    >
                      Mark Shipped
                    </Button>
                  )}
                  {order.status !== "delivered" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-2 border-green-300 text-green-700 hover:bg-green-50 font-semibold"
                      onClick={() => updateOrderStatus(order.id, "delivered")}
                    >
                      Mark Delivered
                    </Button>
                  )}
                  {order.status !== "cancelled" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-2 border-red-300 text-red-700 hover:bg-red-50 font-semibold"
                      onClick={() => updateOrderStatus(order.id, "cancelled")}
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredOrders.length === 0 && (
            <Card className="p-12 border-2 border-dashed border-slate-300">
              <div className="text-center">
                <ShoppingCart className="h-20 w-20 text-slate-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2 text-slate-900">No orders found</h3>
                <p className="text-slate-600 font-medium">
                  {filter === "all"
                    ? "No orders have been placed yet"
                    : `No ${filter} orders`}
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AdminSidebar>
  )
}
