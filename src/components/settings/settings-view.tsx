"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { FadeIn } from "@/components/shared/motion"
import { PageHeader, Panel } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  type Category,
  businessProfile as seedProfile,
  categories as seedCategories,
} from "@/lib/mock-data"

type ProfileForm = typeof seedProfile

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function SettingsView() {
  const [profile, setProfile] = useState<ProfileForm>({ ...seedProfile })
  const [categories, setCategories] = useState<Category[]>(
    structuredClone(seedCategories)
  )
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState("")

  function save(label: string) {
    toast.success(`${label} saved`)
  }

  function updateField<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K]
  ) {
    setProfile((prev) => ({ ...prev, [key]: value }))
  }

  function addCategory() {
    const name = newName.trim()
    if (!name) return
    const slug = slugify(name) || `category-${Date.now()}`
    setCategories((prev) => [
      ...prev,
      { id: `cat-local-${Date.now()}`, name, slug },
    ])
    setNewName("")
    setAdding(false)
    toast.success("Category added")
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
                <Button type="button" onClick={() => save("Profile")}>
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
                <Button type="button" onClick={() => save("Business info")}>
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
                        addCategory()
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
                  <Button type="button" size="sm" onClick={addCategory}>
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
              {categories.map((category) => (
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
              ))}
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
