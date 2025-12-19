"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase"
import { onAuthStateChanged } from "firebase/auth"
import { collection, getDocs } from "firebase/firestore"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Users as UsersIcon, Mail, Calendar } from "lucide-react"

interface User {
  id: string
  email: string
  displayName?: string
  createdAt: any
}

export default function AdminUsers() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user || user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        router.push("/login")
        return
      }

      await fetchUsers()
      setLoading(false)
    })

    return () => unsubscribe()
  }, [router])

  const fetchUsers = async () => {
    try {
      const usersSnap = await getDocs(collection(db, "users"))
      const usrs = usersSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as User[]
      setUsers(usrs)
    } catch (error) {
      console.error("Error fetching users:", error)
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Users</h1>
          <p className="text-slate-600 mt-2 text-lg font-medium">
            Manage registered users ({users.length} total)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <Card key={user.id} className="hover:shadow-xl transition-shadow border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-14 w-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                    <UsersIcon className="h-7 w-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900">
                      {user.displayName || "Anonymous User"}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                      ID: {user.id.slice(0, 8)}...
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2 rounded-lg">
                    <Mail className="h-5 w-5 text-indigo-600" />
                    <span className="font-medium">{user.email || "No email"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2 rounded-lg">
                    <Calendar className="h-5 w-5 text-indigo-600" />
                    <span className="font-medium">
                      {user.createdAt
                        ? new Date(user.createdAt.seconds * 1000).toLocaleDateString()
                        : "Unknown"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {users.length === 0 && (
          <Card className="p-12">
            <div className="text-center">
              <UsersIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No users yet</h3>
              <p className="text-muted-foreground">
                Users will appear here once they register on your site
              </p>
            </div>
          </Card>
        )}
      </div>
    </AdminSidebar>
  )
}
