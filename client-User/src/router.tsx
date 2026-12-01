import { createBrowserRouter } from "react-router";
import App from "./App";
import { AllPostContainer } from "./components/AllPostContainer";
import ErrorPage, { ErrorContent } from "./Pages/Error";

// pages other than home are loaded on demand, so the home page's bundle stays small.
// the router waits for the code before navigating, so there's no loading flash
export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <AllPostContainer /> },
      {
        path: "/login",
        lazy: () =>
          import("./Pages/Login").then((m) => ({ Component: m.LoginPage })),
      },
      {
        path: "/signup",
        lazy: () =>
          import("./Pages/SignUp").then((m) => ({ Component: m.SignUp })),
      },
      { path: "/errorpage", element: <ErrorContent /> },
      {
        path: "/viewpost/:postid",
        lazy: () =>
          import("./Pages/ViewPost").then((m) => ({ Component: m.ViewPost })),
      },
      {
        path: "/about",
        lazy: () =>
          import("./Pages/About").then((m) => ({ Component: m.About })),
      },
      {
        path: "/feedback",
        lazy: () =>
          import("./Pages/Feedback").then((m) => ({ Component: m.Feedback })),
      },
    ],
  },
]);
