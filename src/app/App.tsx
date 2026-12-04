import { RouterProvider } from "react-router";
import { CommunityProvider } from "./Community";
import { LanguageProvider } from "./I18n";
import { router } from "./routes";
import { ThemeProvider } from "./Theme";

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CommunityProvider>
          <RouterProvider router={router} />
        </CommunityProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
