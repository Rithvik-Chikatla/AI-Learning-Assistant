frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── project/[id]/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── ProjectCard.tsx
│   │   │   └── CreateProjectModal.tsx
│   │   ├── project/
│   │   │   ├── SummaryTab.tsx
│   │   │   ├── NotesTab.tsx
│   │   │   ├── FlashcardsTab.tsx
│   │   │   ├── QuizTab.tsx
│   │   │   └── ChatTab.tsx
│   │   └── ui/  (shadcn components)
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── auth.ts
│   │   │   ├── projects.ts
│   │   │   ├── summary.ts
│   │   │   ├── notes.ts
│   │   │   ├── flashcards.ts
│   │   │   ├── quiz.ts
│   │   │   └── chat.ts
│   │   └── auth/
│   │       └── middleware.ts
│   ├── hooks/
│   │   └── useAuth.ts
│   ├── store/
│   │   └── authStore.ts
│   └── types/
│       └── index.ts
├── next.config.ts
├── tailwind.config.ts
├── .env.local
└── package.json