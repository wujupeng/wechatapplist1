import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./components/Home";
import { Upload } from "./components/Upload";
import { DrawResults } from "./components/DrawResults";
import { TicketDetail } from "./components/TicketDetail";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "upload", Component: Upload },
      { path: "draw-results", Component: DrawResults },
      { path: "ticket/:id", Component: TicketDetail },
    ],
  },
]);
