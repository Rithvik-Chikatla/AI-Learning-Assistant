"use client"
import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { quizApi } from "@/lib/api/quiz"
import { QuizQuestion } from "@/types"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Wand2, Loader2, Check, X, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

export function QuizTab({ projectId }: { projectId: string }) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const qc = useQueryClient()

  const { data: questions = [], isLoading } = useQuery<QuizQuestion[]>({
    queryKey: ["quiz", projectId],
    queryFn: () => quizApi.get(projectId),
    retry: false,
  })

  const { mutate: generate, isPending } = useMutation({
    mutationFn: () => quizApi.generate(projectId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["quiz", projectId] })
      setAnswers({})
      setSubmitted(false)
      toast.success("Quiz generated!")
    },
    onError: () => toast.error("Failed to generate quiz"),
  })

  const score = submitted
    ? questions.filter((q) => answers[q.id] === q.answer).length
    : 0

  const handleReset = () => {
    setAnswers({})
    setSubmitted(false)
  }

  if (isLoading) {
    return (
      <div className="space-y-4 pt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border rounded-xl p-4 space-y-3">
            <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
            <div className="grid grid-cols-2 gap-2">
              {[1, 2, 3, 4].map((j) => <div key={j} className="h-9 bg-muted animate-pulse rounded" />)}
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-muted w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
          <Wand2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-2">No quiz yet</h3>
        <p className="text-muted-foreground text-sm mb-6">Generate 10 multiple-choice questions to test your knowledge</p>
        <Button onClick={() => generate()} disabled={isPending} className="gap-2">
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          Generate Quiz
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Quiz</h2>
          {submitted && (
            <p className="text-sm text-muted-foreground mt-0.5">
              Score: <span className="font-semibold text-foreground">{score}/{questions.length}</span>
              {score === questions.length && " 🎉"}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {submitted && (
            <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => generate()} disabled={isPending} className="gap-1.5">
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
            Regenerate
          </Button>
        </div>
      </div>

      {/* Score bar */}
      {submitted && (
        <div className="bg-muted rounded-xl p-4 flex items-center gap-4">
          <div className="text-3xl font-bold">{Math.round((score / questions.length) * 100)}%</div>
          <div>
            <p className="font-medium text-sm">
              {score === questions.length ? "Perfect score!" : score >= questions.length * 0.7 ? "Great job!" : "Keep practicing!"}
            </p>
            <p className="text-xs text-muted-foreground">{score} out of {questions.length} correct</p>
          </div>
        </div>
      )}

      {/* Questions */}
      <div className="space-y-4">
        {questions.map((q, i) => (
          <div key={q.id} className="border rounded-xl p-5">
            <p className="font-medium text-sm mb-3">
              <span className="text-muted-foreground mr-2">{i + 1}.</span>
              {q.question}
            </p>
            <div className="grid grid-cols-1 gap-2">
              {q.options.map((option) => {
                const isSelected = answers[q.id] === option
                const isCorrect = option === q.answer
                const showResult = submitted

                return (
                  <button
                    key={option}
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: option }))}
                    className={cn(
                      "text-left px-4 py-2.5 rounded-lg border text-sm transition-colors",
                      !showResult && isSelected && "border-primary bg-primary/5",
                      !showResult && !isSelected && "border-border hover:border-foreground/30 hover:bg-muted/50",
                      showResult && isCorrect && "border-green-500 bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100",
                      showResult && isSelected && !isCorrect && "border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100",
                      showResult && !isSelected && !isCorrect && "border-border opacity-50",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      {option}
                      {showResult && isCorrect && <Check className="w-4 h-4 text-green-600 shrink-0" />}
                      {showResult && isSelected && !isCorrect && <X className="w-4 h-4 text-red-600 shrink-0" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Submit */}
      {!submitted && questions.length > 0 && (
        <Button
          className="w-full"
          disabled={Object.keys(answers).length < questions.length}
          onClick={() => setSubmitted(true)}
        >
          Submit Quiz ({Object.keys(answers).length}/{questions.length} answered)
        </Button>
      )}
    </div>
  )
}
