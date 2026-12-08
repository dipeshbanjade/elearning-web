import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface ConfirmOptions {
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
}

interface ConfirmState extends ConfirmOptions {
  message: string;
}

interface ConfirmContextValue {
  confirm: (message: string, options?: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

// A styled, Promise-based stand-in for window.confirm — same call-site
// shape (`if (!(await confirm(...))) return;`) so it's a drop-in swap,
// but rendered as an app-styled modal instead of the browser's native
// (and, per feedback, "weird looking") confirm dialog.
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfirmState | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback(
    (message: string, options?: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        resolverRef.current = resolve;
        setState({ message, ...options });
      }),
    [],
  );

  const settle = (result: boolean) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {state && (
        <div
          role="presentation"
          className="confirm-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) settle(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            className="confirm-modal"
          >
            <h2 id="confirm-modal-title" className="confirm-modal-title">
              {state.title ?? "Please confirm"}
            </h2>
            <p className="confirm-modal-message">{state.message}</p>
            <div className="confirm-modal-actions">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => settle(false)}
              >
                {state.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="button"
                className={`btn ${state.variant === "danger" ? "btn-danger" : "btn-primary"}`}
                onClick={() => settle(true)}
                autoFocus
              >
                {state.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useConfirm must be used inside ConfirmProvider");
  }
  return context.confirm;
}
