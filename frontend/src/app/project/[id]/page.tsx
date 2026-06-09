"use client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SummaryTab } from "@/components/project/SummaryTab"
import { NotesTab } from "@/components/project/NotesTab"
import { FlashcardsTab } from "@/components/project/FlashcardsTab"
import { QuizTab } from "@/components/project/QuizTab"
import { ChatTab } from "@/components/project/ChatTab"
import { ProjectHeader } from "@/components/project/ProjectHeader"

export default function ProjectPage({ params }: Readonly<{ params: { id: string } }>) {
  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <ProjectHeader projectId={params.id} />

      <div className="flex flex-1 overflow-hidden max-w-350 w-full mx-auto px-4 pb-6 gap-5">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          <Tabs defaultValue="summary" className="flex flex-col h-full">
            <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0 h-auto shrink-0">
              {[
                { value: "summary", label: "Summary" },
                { value: "notes", label: "Notes" },
                { value: "flashcards", label: "Flashcards" },
                { value: "quiz", label: "Quiz" },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="relative rounded-none border-b-2 border-transparent px-4 py-3 text-sm font-medium text-muted-foreground transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none bg-transparent hover:text-foreground"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="flex-1 overflow-y-auto pt-6">
              <TabsContent value="summary" className="mt-0">
                <SummaryTab projectId={params.id} />
              </TabsContent>
              <TabsContent value="notes" className="mt-0">
                <NotesTab projectId={params.id} />
              </TabsContent>
              <TabsContent value="flashcards" className="mt-0">
                <FlashcardsTab projectId={params.id} />
              </TabsContent>
              <TabsContent value="quiz" className="mt-0">
                <QuizTab projectId={params.id} />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Chat sidebar */}
        <div className="w-90 shrink-0 hidden lg:flex flex-col border rounded-2xl overflow-hidden bg-background shadow-sm">
          <div className="px-4 py-3 border-b flex items-center gap-2 shrink-0">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-sm font-medium">AI Assistant</span>
          </div>
          <div className="flex-1 min-h-0">
            <ChatTab projectId={params.id} />
          </div>
        </div>
      </div>
    </div>
  )
}