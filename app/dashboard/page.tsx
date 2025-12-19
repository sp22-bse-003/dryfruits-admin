"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase"
import { onAuthStateChanged } from "firebase/auth"
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, Users, TrendingUp, Clock } from "lucide-react"

interface Stats {
  totalProducts: number
  totalOrders: number
  totalUsers: number
  totalRevenue: number
}

interface RecentOrder {
  id: string
  customerName?: string
  customer?: {
    name?: string
    phone?: string
    email?: string
    address?: string
    city?: string
  }
  total: number
  status: string
  createdAt: any
  items?: Array<{
    name: string
    quantity: number
  }>
}

export default function AdminDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
  })
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user || user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        router.push("/login")
        return
      }

      try {
        // Fetch products
        const productsSnap = await getDocs(collection(db, "products"))
        const products = productsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))

        // Fetch orders
        const ordersSnap = await getDocs(collection(db, "orders"))
        const orders = ordersSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))

        // Fetch users
        const usersSnap = await getDocs(collection(db, "users"))
        const users = usersSnap.docs

        // Calculate stats
        const totalRevenue = orders.reduce((sum, order: any) => sum + (order.total || 0), 0)

        setStats({
          totalProducts: products.length,
          totalOrders: orders.length,
          totalUsers: users.length,
          totalRevenue,
        })

        // Get recent orders
        const recentOrdersQuery = query(
          collection(db, "orders"),
          orderBy("createdAt", "desc"),
          limit(5)
        )
        const recentOrdersSnap = await getDocs(recentOrdersQuery)
        const recent = recentOrdersSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as RecentOrder[]
        setRecentOrders(recent)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [router])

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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-2 text-lg">Welcome back! Here's what's happening today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-blue-100">
                Total Products
              </CardTitle>
              <Package className="h-5 w-5 text-blue-100" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{stats.totalProducts}</div>
              <p className="text-xs text-blue-100 mt-2 font-medium">Active in store</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 border-0 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-emerald-100">
                Total Orders
              </CardTitle>
              <ShoppingCart className="h-5 w-5 text-emerald-100" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{stats.totalOrders}</div>
              <p className="text-xs text-emerald-100 mt-2 font-medium">All time</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-purple-100">
                Total Users
              </CardTitle>
              <Users className="h-5 w-5 text-purple-100" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-purple-100 mt-2 font-medium">Registered</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 border-0 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-orange-100">
                Total Revenue
              </CardTitle>
              <TrendingUp className="h-5 w-5 text-orange-100" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">Rs. {stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-orange-100 mt-2 font-medium">All time sales</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card className="shadow-md border-slate-200">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100">
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Clock className="h-5 w-5 text-indigo-600" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-slate-500 text-center py-8 font-medium">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => {
                  const customerName = order.customer?.name || order.customerName || "Guest Customer"
                  const customerPhone = order.customer?.phone
                  const itemCount = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0
                  
                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all duration-200 cursor-pointer"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-bold text-slate-900">{customerName}</p>
                          {customerPhone && (
                            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-medium">
                              {customerPhone}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 font-medium">
                          Order #{order.id.slice(0, 8)}
                          {itemCount > 0 && (
                            <span className="ml-2 text-slate-400">
                              • {itemCount} item{itemCount !== 1 ? 's' : ''}
                            </span>
                          )}
                        </p>
                        {order.customer?.city && (
                          <p className="text-xs text-slate-400 mt-1 font-medium">
                            📍 {order.customer.city}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900 text-lg">Rs. {order.total.toLocaleString()}</p>
                        <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mt-1 ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'processing' ? 'bg-purple-100 text-purple-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminSidebar>
  )
}
