"use client"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation } from "@tanstack/react-query"
import { projectsApi } from "@/lib/api/projects"
import { toast } from "sonner"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Youtube, Globe, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  source_url: z.string().url("Enter a valid URL"),
})

type FormData = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSuccess: () => void
}

export function CreateProjectModal({ open, onOpenChange, onSuccess }: Props) {
  const [sourceType, setSourceType] = useState<"youtube" | "website">("youtube")

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const { mutate, isPending } = useMutation({
    mutationFn: (data: FormData) =>
      projectsApi.create({ ...data, source_type: sourceType }),
    onSuccess: () => {
      toast.success("Project created! Content is being processed.")
      reset()
      onSuccess()
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to create project")
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Project</DialogTitle>
          <DialogDescription>
            Paste a YouTube URL or website link to get started
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-4 mt-2">
          {/* Source Type Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-muted rounded-lg">
            {(["youtube", "website"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSourceType(type)}
                className={cn(
                  "flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all",
                  sourceType === type
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {type === "youtube" ? (
                  <><Youtube className="w-4 h-4 text-red-500" />YouTube</>
                ) : (
                  <><Globe className="w-4 h-4 text-blue-500" />Website</>
                )}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <Label htmlFor="title">Project Title</Label>
            <Input
              id="title"
              placeholder="e.g. Machine Learning Basics"
              {...register("title")}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="source_url">
              {sourceType === "youtube" ? "YouTube URL" : "Website URL"}
            </Label>
            <Input
              id="source_url"
              placeholder={
                sourceType === "youtube"
                  ? "https://youtube.com/watch?v=..."
                  : "https://example.com/article"
              }
              {...register("source_url")}
            />
            {errors.source_url && (
              <p className="text-xs text-destructive">{errors.source_url.message}</p>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={isPending}>
              {isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating…</>
              ) : "Create Project"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
