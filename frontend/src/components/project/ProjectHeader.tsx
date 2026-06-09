"use client"
import { useQuery } from "@tanstack/react-query"
import { projectsApi } from "@/lib/api/projects"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, PlayCircle, Globe, Clock, CheckCircle2, XCircle } from "lucide-react"
import Link from "next/link"

const statusConfig = {
  processing: { label: "Processing", icon: Clock, className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  ready:      { label: "Ready",      icon: CheckCircle2, className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  failed:     { label: "Failed",     icon: XCircle,    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
}

export function ProjectHeader({ projectId }: Readonly<{ projectId: string }>) {
  const { data: project, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectsApi.get(projectId),
    staleTime: 0,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      // Poll every 2s while status is unknown (initial load) or still processing
      return !status || status === "processing" ? 2000 : false
    },
  })

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 sticky top-0 z-10">
      <div className="max-w-350 mx-auto px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" className="shrink-0 -ml-2">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>

        {isLoading && (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        )}
        {!isLoading && project && (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              {project.source_type === "youtube"
                ? <PlayCircle className="w-4 h-4 text-red-500 shrink-0" />
                : <Globe className="w-4 h-4 text-blue-500 shrink-0" />
              }
              <h1 className="font-semibold text-sm truncate">{project.title}</h1>
            </div>

            {(() => {
              const cfg = statusConfig[project.status] ?? statusConfig.processing
              const Icon = cfg.icon
              return (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${cfg.className}`}>
                  <Icon className="w-3 h-3" />
                  {cfg.label}
                </span>
              )
            })()}

            <a
              href={project.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-foreground truncate hidden md:block ml-auto"
            >
              {project.source_url}
            </a>
          </div>
        )}
      </div>
    </header>
  )
}
