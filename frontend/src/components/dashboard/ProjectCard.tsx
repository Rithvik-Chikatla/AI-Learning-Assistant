"use client"
import Link from "next/link"
import { Project } from "@/types"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDate, truncate } from "@/lib/utils"
import { Youtube, Globe, Trash2, ArrowRight, Loader2 } from "lucide-react"

interface Props {
  project: Project
  onDelete: () => void
}

export function ProjectCard({ project, onDelete }: Props) {
  const isProcessing = project.status === "processing"
  const isFailed = project.status === "failed"

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {project.source_type === "youtube" ? (
              <div className="bg-red-50 p-1.5 rounded-md shrink-0">
                <Youtube className="w-4 h-4 text-red-500" />
              </div>
            ) : (
              <div className="bg-blue-50 p-1.5 rounded-md shrink-0">
                <Globe className="w-4 h-4 text-blue-500" />
              </div>
            )}
            <span className="font-medium text-sm truncate">{project.title}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={(e) => { e.preventDefault(); onDelete() }}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-xs text-muted-foreground mb-3 truncate">
          {truncate(project.source_url, 60)}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isProcessing && (
              <Badge variant="secondary" className="gap-1 text-xs">
                <Loader2 className="w-3 h-3 animate-spin" />
                Processing
              </Badge>
            )}
            {isFailed && (
              <Badge variant="destructive" className="text-xs">Failed</Badge>
            )}
            {!isProcessing && !isFailed && (
              <span className="text-xs text-muted-foreground">{formatDate(project.created_at)}</span>
            )}
          </div>

          {!isProcessing && !isFailed && (
            <Link href={`/project/${project.id}`}>
              <Button variant="ghost" size="sm" className="gap-1 h-7 text-xs">
                Open
                <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
