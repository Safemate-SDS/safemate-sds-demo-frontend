import { createBrowserRouter } from "react-router";
import {
  CommunityPage,
  ModerationPage,
  MyReportsPage,
  ReportDetailPage,
  ReportFormPage,
} from "./Community";
import { AppShell, AnalyzePage, GuidePage, HistoryPage, ResultPage } from "./SafeMate";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppShell,
    children: [
      { index: true, Component: AnalyzePage },
      { path: "history", Component: HistoryPage },
      { path: "community", Component: CommunityPage },
      { path: "community/report", Component: ReportFormPage },
      { path: "community/report/:id", Component: ReportDetailPage },
      { path: "my-reports", Component: MyReportsPage },
      { path: "moderation", Component: ModerationPage },
      { path: "guide", Component: GuidePage },
      { path: "result/:id", Component: ResultPage },
    ],
  },
]);
