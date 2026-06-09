"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { summaryApi } from "@/lib/api/summary"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { Wand2, Loader2, Copy, Check } from "lucide-react"
import { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function SummaryTab({ projectId }: { projectId: string }) {
  const [copied, setCopied] = useState(false)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ["summary", projectId],
    queryFn: () => summaryApi.get(projectId),
    retry: false,
  })

  const { mutate: generate, isPending } = useMutation({
    mutationFn: () => summaryApi.generate(projectId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["summary", projectId] })
      toast.success("Summary generated!")
    },
    onError: () => toast.error("Failed to generate summary"),
  })

  const handleCopy = () => {
    if (data?.summary) {
      navigator.clipboard.writeText(data.summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (isLoading) return <SummarySkeleton />

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-muted w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
          <Wand2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-2">No summary yet</h3>
        <p className="text-muted-foreground text-sm mb-6">Generate a concise summary of this content</p>
        <Button onClick={() => generate()} disabled={isPending} className="gap-2">
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          Generate Summary
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Summary</h2>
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

      <div className="prose prose-sm max-w-none">
        <div className="bg-muted/40 rounded-xl p-6 text-sm leading-relaxed">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => <h1 className="text-lg font-bold mb-3 mt-4 first:mt-0">{children}</h1>,
              h2: ({ children }) => <h2 className="text-base font-bold mb-2 mt-4 first:mt-0">{children}</h2>,
              h3: ({ children }) => <h3 className="text-sm font-semibold mb-2 mt-3 first:mt-0">{children}</h3>,
              p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
              ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
              strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
              em: ({ children }) => <em className="italic">{children}</em>,
              hr: () => <hr className="my-4 border-border" />,
            }}
          >
            {data.summary}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  )
}

function SummarySkeleton() {
  return (
    <div className="space-y-3 pt-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/6" />
      <Skeleton className="h-4 w-full" />
    </div>
  )
}
