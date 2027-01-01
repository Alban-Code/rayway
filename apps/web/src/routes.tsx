import { type RouteObject } from "react-router";
import { AuthPage } from "@/pages/AuthPage";
import { CheckEmailPage } from "@/pages/CheckEmailPage";
import { VerifyEmailPage } from "@/pages/VerifyEmailPage";
import { ForgotPasswordPage } from "@/pages/ForgotPasswordPage";
import { ResetPasswordPage } from "@/pages/ResetPasswordPage";
import { AccountPage } from '@/pages/AccountPage';
import { PrivacyPage } from "@/pages/PrivacyPage";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { RedirectIfAuth } from "@/components/auth/RedirectIfAuth";
import { CardsPage } from "@/pages/CardsPage";
import { CardDetailSheet } from "@/components/cards/detail/CardDetailSheet";
import { AppLayout } from "@/components/layouts/AppLayout";
import { Home } from "@/pages/Home";
import { DecksPage } from "@/pages/DecksPage";
import { DeckDetailPage } from "./pages/DeckDetailPage";
import { NewDeckPage } from "@/pages/NewDeckPage";
import { DeckEditorPage } from "@/pages/DeckEditorPage";
import { DeckEditPage } from "@/pages/DeckEditPage";
import { DeckCardSheet } from "@/components/decks/detail/DeckCardSheet";

export const routes: RouteObject[] = [
  {
    element: <RedirectIfAuth />,
    children: [
      { path: "/sign-in", element: <AuthPage /> },
      { path: "/sign-up", element: <AuthPage /> }
    ]
  },
  // Hors des gardes : ces étapes se suivent avec ou sans session.
  { path: "/check-email", element: <CheckEmailPage /> },
  { path: "/verify-email", element: <VerifyEmailPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password", element: <ResetPasswordPage /> },
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/privacy", element: <PrivacyPage /> },
      {
        path: '/cards', element: <CardsPage />, children: [
          { path: '/cards/:code', element: <CardDetailSheet /> }
        ]
      },
      {
        element: <RequireAuth />,
        children: [
          { path: '/account', element: <AccountPage /> },
          { path: '/decks', element: <DecksPage /> },
          { path: '/decks/new', element: <NewDeckPage /> },
          { path: '/decks/new/:leaderCode', element: <DeckEditorPage /> },
          { path: '/decks/:id/edit', element: <DeckEditPage /> },
          {
            path: "/decks/:id", element: <DeckDetailPage />, children: [
              { path: "/decks/:id/:variantCode", element: <DeckCardSheet /> }
            ]
          }
        ]
      },
    ]
  }
]
