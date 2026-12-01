import { createBrowserRouter } from "react-router";
import App from "./App";
import { AllPostContainer } from "./components/AllPostContainer";
import { SignUp } from "./Pages/SignUp";
import ErrorPage, { ErrorContent } from "./Pages/Error";
import { ViewPost } from "./Pages/ViewPost";
import { About } from "./Pages/About";
import { LoginPage } from "./Pages/Login";
import { Feedback } from "./Pages/Feedback";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <AllPostContainer /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignUp /> },
      { path: "/errorpage", element: <ErrorContent /> },
      { path: "/viewpost/:postid", element: <ViewPost /> },
      { path: "/about", element: <About /> },
      { path: "/feedback", element: <Feedback /> },
    ],
  },
]);
