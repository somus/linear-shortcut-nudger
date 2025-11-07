import { ToastManager } from "@/components/toast-manager";

type AppProps = {
  autoDismissMs: number;
};

export default function App({ autoDismissMs }: AppProps) {
  return <ToastManager autoDismissMs={autoDismissMs} />;
}
