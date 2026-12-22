"use client";

import { ReactNode, useCallback, useEffect, useRef } from "react";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ModalShell({
  open,
  onClose,
  children,
  panelClassName,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  panelClassName?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<Element | null>(null);

  const trapFocus = useCallback((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      onClose();
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = Array.from(panelRef.current.querySelectorAll(FOCUSABLE)) as HTMLElement[];
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, [onClose]);

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement;
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", trapFocus);
      requestAnimationFrame(() => {
        const close = panelRef.current?.querySelector<HTMLElement>('button[aria-label="Close dialog"]');
        close?.focus();
      });
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", trapFocus);
      if (!open && triggerRef.current instanceof HTMLElement) {
        triggerRef.current.focus();
      }
    };
  }, [open, trapFocus]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 bg-[color:rgba(7,7,7,0.92)] backdrop-blur-[40px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <div className="hazel-shell flex min-h-screen items-center justify-center py-6 md:py-10">
            <motion.div
              ref={panelRef}
              initial={{ y: 20, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 12, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.24 }}
              className={cn(
                "relative w-full max-h-[calc(100vh-3rem)] overflow-y-auto border border-white/10 bg-[color:var(--hazel-bg)] shadow-[0_30px_120px_rgba(0,0,0,0.5)] md:max-h-[calc(100vh-5rem)]",
                panelClassName,
              )}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center border border-white/15 bg-[color:var(--hazel-bg)] text-white transition hover:border-[color:var(--hazel-gold)] hover:text-[color:var(--hazel-soft-gold)]"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
              {children}
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

