import { WorkflowPage } from "./pages/WorkflowPage";
import { OnboardProvider } from "./context/OnboardContext";

export default function App() {
  return (
    <OnboardProvider>
      <WorkflowPage />
    </OnboardProvider>
  );
}
