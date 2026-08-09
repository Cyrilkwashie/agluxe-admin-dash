"use client"

import { useCallback, useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { FadeIn, TableSkeleton } from "@/components/shared/motion"
import { PageHeader, Panel } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  updateBusinessProfile,
  upsertCategory,
} from "@/lib/db/mutations"
import {
  fetchBusinessSettings,
  fetchCategories,
  getCurrentProfile,
} from "@/lib/db/queries"
import type { Category } from "@/lib/types"

type ProfileForm = {
  ownerName: string
  email: string
  phone: string
  businessName: string
  tagline: string
  address: string
  currency: string
  timezone: string
}

const emptyProfile: ProfileForm = {
  ownerName: "",
  email: "",
  phone: "",
  businessName: "",
  tagline: "",
  address: "",
  currency: "USD",
  timezone: "Africa/Accra",
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function settingString(
  settings: Record<string, unknown>,
  key: string,
  fallback = ""
) {
  const value = settings[key]
  if (typeof value === "string") return value
  if (value == null) return fallback
  return String(value)
}

export function SettingsView() {
  const [profile, setProfile] = useState<ProfileForm>(emptyProfile)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState("")

  const load = useCallback(async () => {
    try {
      const [current, settings, cats] = await Promise.all([
        getCurrentProfile(),
        fetchBusinessSettings(),
        fetchCategories(),
      ])
      setProfile({
        ownerName: current?.fullName ?? "",
        email: current?.email ?? "",
        phone: settingString(settings, "phone"),
        businessName: settingString(settings, "business_name", "AGLUXE"),
        tagline: settingString(settings, "tagline"),
        address: settingString(settings, "address"),
        currency: settingString(settings, "currency", "USD"),
        timezone: settingString(settings, "timezone", "Africa/Accra"),
      })
      setCategories(cats)
    } catch {
      toast.error("Failed to load settings")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function updateField<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K]
  ) {
    setProfile((prev) => ({ ...prev, [key]: value }))
  }

  async function saveProfile() {
    setSaving(true)
    try {
      await updateBusinessProfile({
        fullName: profile.ownerName,
        phone: profile.phone,
      })
      toast.success("Profile saved")
    } catch {
      toast.error("Failed to save profile")
    } finally {
      setSaving(false)
    }
  }

  async function saveBusiness() {
    setSaving(true)
    try {
      await updateBusinessProfile({
        businessName: profile.businessName,
        tagline: profile.tagline,
        address: profile.address,
        currency: profile.currency,
        timezone: profile.timezone,
        phone: profile.phone,
      })
      toast.success("Business info saved")
    } catch {
      toast.error("Failed to save business info")
    } finally {
      setSaving(false)
    }
  }

  async function addCategory() {
    const name = newName.trim()
    if (!name) return
    setSaving(true)
    try {
      await upsertCategory(name)
      setNewName("")
      setAdding(false)
      toast.success("Category added")
      const cats = await fetchCategories()
      setCategories(cats)
    } catch {
      toast.error("Failed to add category")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <PageHeader
          title="Settings"
          description="Store profile, business details, and product categories."
        />
        <TableSkeleton rows={6} cols={2} />
      </div>
    )
  }

  return (
    <FadeIn className="mx-auto max-w-3xl">
      <PageHeader
        title="Settings"
        description="Store profile, business details, and product categories."
      />

      <Panel>
        <Tabs defaultValue="profile" className="gap-0">
          <div className="border-b border-border px-4 pt-3">
            <TabsList variant="line" className="w-full justify-start sm:w-auto">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="business">Business info</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="profile" className="p-4 sm:p-6">
            <CardHeader className="mb-4 p-0">
              <CardTitle className="text-base">Owner profile</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-0 sm:grid-cols-2">
              <Field
                label="Owner name"
                value={profile.ownerName}
                onChange={(value) => updateField("ownerName", value)}
              />
              <Field
                label="Email"
                type="email"
                value={profile.email}
                onChange={(value) => updateField("email", value)}
              />
              <Field
                label="Phone"
                value={profile.phone}
                onChange={(value) => updateField("phone", value)}
                className="sm:col-span-2"
              />
              <div className="sm:col-span-2">
                <Button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveProfile()}
                >
                  Save
                </Button>
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="business" className="p-4 sm:p-6">
            <CardHeader className="mb-4 p-0">
              <CardTitle className="text-base">Business info</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-0 sm:grid-cols-2">
              <Field
                label="Business name"
                value={profile.businessName}
                onChange={(value) => updateField("businessName", value)}
              />
              <Field
                label="Tagline"
                value={profile.tagline}
                onChange={(value) => updateField("tagline", value)}
              />
              <Field
                label="Address"
                value={profile.address}
                onChange={(value) => updateField("address", value)}
                className="sm:col-span-2"
              />
              <Field
                label="Currency"
                value={profile.currency}
                onChange={(value) => updateField("currency", value)}
              />
              <Field
                label="Timezone"
                value={profile.timezone}
                onChange={(value) => updateField("timezone", value)}
              />
              <div className="sm:col-span-2">
                <Button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveBusiness()}
                >
                  Save
                </Button>
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="categories" className="p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <CardHeader className="p-0">
                <CardTitle className="text-base">Categories</CardTitle>
              </CardHeader>
              {!adding && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAdding(true)}
                >
                  <Plus data-icon="inline-start" />
                  Add category
                </Button>
              )}
            </div>

            {adding && (
              <div className="mb-4 flex flex-col gap-2 rounded-xl border border-border bg-muted/40 p-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Label htmlFor="new-category">Name</Label>
                  <Input
                    id="new-category"
                    value={newName}
                    onChange={(event) => setNewName(event.target.value)}
                    placeholder="e.g. Anklets"
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault()
                        void addCategory()
                      }
                    }}
                  />
                  {newName.trim() && (
                    <p className="text-[11px] text-muted-foreground">
                      Slug: {slugify(newName) || "—"}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={saving}
                    onClick={() => void addCategory()}
                  >
                    Add
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setAdding(false)
                      setNewName("")
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <ul className="divide-y divide-border rounded-xl border border-border">
              {categories.length === 0 ? (
                <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                  No categories yet
                </li>
              ) : (
                categories.map((category) => (
                  <li
                    key={category.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {category.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        /{category.slug}
                      </p>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </TabsContent>
        </Tabs>
      </Panel>
    </FadeIn>
  )
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  className,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  className?: string
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-")
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
