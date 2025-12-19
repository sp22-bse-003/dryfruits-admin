"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth } from "@/lib/firebase"
import { onAuthStateChanged, updatePassword } from "firebase/auth"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Settings as SettingsIcon, Lock, Mail } from "lucide-react"

export default function AdminSettings() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [adminEmail, setAdminEmail] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user || user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        router.push("/login")
        return
      }

      setAdminEmail(user.email || "")
      setLoading(false)
    })

    return () => unsubscribe()
  }, [router])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage("")

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match")
      return
    }

    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters")
      return
    }

    setUpdating(true)

    try {
      const user = auth.currentUser
      if (user) {
        await updatePassword(user, newPassword)
        setMessage("Password updated successfully!")
        setNewPassword("")
        setConfirmPassword("")
      }
    } catch (error: any) {
      setMessage(error.message || "Failed to update password")
    } finally {
      setUpdating(false)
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
          <h1 className="text-4xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-600 mt-2 text-lg font-medium">
            Manage your admin account settings
          </p>
        </div>

        <div className="max-w-2xl space-y-6">
          <Card className="border-slate-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white">
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <Mail className="h-6 w-6 text-indigo-600" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold">Admin Email</Label>
                <Input value={adminEmail} disabled className="bg-slate-100 border-slate-300 text-slate-700 font-medium" />
                <p className="text-sm text-slate-600 font-medium">
                  Your admin email is configured in environment variables
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white">
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <Lock className="h-6 w-6 text-indigo-600" />
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-slate-700 font-semibold">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="border-2 border-slate-300 focus:border-indigo-500 font-medium"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-slate-700 font-semibold">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="border-2 border-slate-300 focus:border-indigo-500 font-medium"
                    required
                  />
                </div>

                {message && (
                  <div
                    className={`p-3 rounded-lg text-sm font-semibold ${
                      message.includes("successfully")
                        ? "bg-green-100 text-green-800 border-2 border-green-300"
                        : "bg-red-100 text-red-800 border-2 border-red-300"
                    }`}
                  >
                    {message}
                  </div>
                )}

                <Button type="submit" disabled={updating} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg font-semibold">
                  {updating ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white">
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <SettingsIcon className="h-6 w-6 text-indigo-600" />
                Site Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold">Site Name</Label>
                <Input value="DryFruits.pk" disabled className="bg-slate-100 border-slate-300 text-slate-700 font-medium" />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold">Firebase Project</Label>
                <Input value="a1dryfruits-e5b09" disabled className="bg-slate-100 border-slate-300 text-slate-700 font-medium" />
              </div>
              <p className="text-sm text-slate-600 font-medium">
                Site configuration is managed through environment variables and Firebase
                console
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminSidebar>
  )
}
