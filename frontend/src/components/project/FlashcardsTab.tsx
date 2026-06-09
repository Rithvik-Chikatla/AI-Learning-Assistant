"use client"
import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { flashcardsApi } from "@/lib/api/flashcards"
import { Flashcard } from "@/types"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, RotateCcw, Wand2, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export function FlashcardsTab({ projectId }: { projectId: string }) {
  const [current, setCurrent] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const qc = useQueryClient()

  const { data: flashcards = [], isLoading } = useQuery<Flashcard[]>({
    queryKey: ["flashcards", projectId],
    queryFn: () => flashcardsApi.get(projectId),
    retry: false,
  })

  const { mutate: generate, isPending } = useMutation({
    mutationFn: () => flashcardsApi.generate(projectId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["flashcards", projectId] })
      setCurrent(0)
      setFlipped(false)
      toast.success("Flashcards generated!")
    },
    onError: () => toast.error("Failed to generate flashcards"),
  })

  const card = flashcards[current]

  const next = () => { setCurrent((c) => (c + 1) % flashcards.length); setFlipped(false) }
  const prev = () => { setCurrent((c) => (c - 1 + flashcards.length) % flashcards.length); setFlipped(false) }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <div className="w-full max-w-xl h-64 bg-muted animate-pulse rounded-xl" />
        <div className="flex gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-9 w-9 bg-muted animate-pulse rounded-md" />)}
        </div>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-muted w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
          <Wand2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-2">No flashcards yet</h3>
        <p className="text-muted-foreground text-sm mb-6">Generate flashcards to study key concepts</p>
        <Button onClick={() => generate()} disabled={isPending} className="gap-2">
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          Generate Flashcards
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className="flex items-center justify-between w-full max-w-xl">
        <p className="text-sm text-muted-foreground">{current + 1} / {flashcards.length}</p>
        <Button variant="outline" size="sm" onClick={() => generate()} disabled={isPending} className="gap-1.5">
          {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
          Regenerate
        </Button>
      </div>

      <div
        className="w-full max-w-xl cursor-pointer perspective-1000"
        onClick={() => setFlipped(!flipped)}
        style={{ perspective: "1000px" }}
      >
        <div
          className="relative w-full h-64 transition-transform duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)"
          }}
        >
          <Card className="absolute inset-0 flex items-center justify-center p-8 text-center backface-hidden">
            <div>
              <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide">Question</p>
              <p className="text-xl font-medium">{card.question}</p>
              <p className="text-xs text-muted-foreground mt-4">Click to reveal answer</p>
            </div>
          </Card>
          <Card className="absolute inset-0 flex items-center justify-center p-8 text-center bg-primary text-primary-foreground"
            style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}
          >
            <div>
              <p className="text-xs opacity-70 mb-3 uppercase tracking-wide">Answer</p>
              <p className="text-lg">{card.answer}</p>
            </div>
          </Card>
        </div>
      </div>

      <div className="flex gap-4">
        <Button variant="outline" onClick={prev}><ChevronLeft className="w-4 h-4" /></Button>
        <Button variant="outline" onClick={() => setFlipped(false)}><RotateCcw className="w-4 h-4" /></Button>
        <Button variant="outline" onClick={next}><ChevronRight className="w-4 h-4" /></Button>
      </div>
    </div>
  )
}