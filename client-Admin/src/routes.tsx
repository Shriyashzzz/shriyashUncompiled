import { createBrowserRouter } from "react-router";
import App, { RequireAuth } from "./App";
import { LoginPage } from "./pages/Login";
import { Posts } from "./pages/Posts";
import ErrorPage, { ErrorContent } from "./pages/Error";
import { NewPost } from "./pages/NewPost";
import { EditPost } from "./pages/EditPost";
import { NewNewsLetter } from "./pages/NewNewsletter";
import { Newsletters } from "./pages/Newsletters";
import { EditNewsLetter } from "./pages/EditNewsLetter";
import { EditAbout } from "./pages/EditAbout";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/error", element: <ErrorContent /> },
      {
        element: <RequireAuth />,
        children: [
          { index: true, element: <Posts /> },
          { path: "/home/newsletters", element: <Newsletters /> },
          { path: "/new/post", element: <NewPost /> },
          { path: "/edit/:postId", element: <EditPost /> },
          { path: "/new/newsletter", element: <NewNewsLetter /> },
          { path: "/edit/newsletter/:letterId", element: <EditNewsLetter /> },
          { path: "/about", element: <EditAbout /> },
        ],
      },
    ],
  },
]);
