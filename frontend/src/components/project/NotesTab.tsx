"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { notesApi } from "@/lib/api/notes"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { Wand2, Loader2, Copy, Check } from "lucide-react"
import { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function NotesTab({ projectId }: { projectId: string }) {
  const [copied, setCopied] = useState(false)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ["notes", projectId],
    queryFn: () => notesApi.get(projectId),
    retry: false,
  })

  const { mutate: generate, isPending } = useMutation({
    mutationFn: () => notesApi.generate(projectId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notes", projectId] })
      toast.success("Notes generated!")
    },
    onError: () => toast.error("Failed to generate notes"),
  })

  const handleCopy = () => {
    if (data?.content) {
      navigator.clipboard.writeText(data.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3 pt-2">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-4 w-full" />)}
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-muted w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
          <Wand2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-2">No notes yet</h3>
        <p className="text-muted-foreground text-sm mb-6">Generate structured study notes with key concepts and examples</p>
        <Button onClick={() => generate()} disabled={isPending} className="gap-2">
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          Generate Notes
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Study Notes</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => generate()} disabled={isPending} className="gap-1.5">
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
            Regenerate
          </Button>
        </div>
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {data.content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
