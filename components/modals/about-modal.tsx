"use client";

import { L, LocalizedProps } from "@/components/ui/localized";



import type { RefObject } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/providers/language-provider";
import { useLenisModal } from "@/hooks/use-lenis-modal";
import { RichText } from "@/lib/markdown";

interface AboutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

export function AboutModal({ open, onOpenChange, returnFocusRef }: AboutModalProps) {
  const { content } = useLanguage();
  const article = content.about.modal;
  useLenisModal(open);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="about-editorial-dialog"
        onCloseAutoFocus={event => {
          event.preventDefault();
          returnFocusRef.current?.focus({ preventScroll: true });
        }}>
        <LocalizedProps><div className="about-modal-scroll" data-lenis-prevent="true" tabIndex={0}
          role="region" aria-label={article.title}>
          <DialogHeader className="about-modal-head">
            <p className="about-editorial-label"><L>{article.label}</L></p>
            <DialogTitle className="about-modal-title"><L>{article.title}</L></DialogTitle>
            <DialogDescription className="sr-only"><L>{article.keywords.join(" / ")}</L></DialogDescription>
            <p className="about-modal-keywords">
              {article.keywords.map((keyword, index) => <span key={keyword}>
                {index > 0 && <i aria-hidden="true">/</i>}<L>{keyword}</L>
              </span>)}
            </p>
          </DialogHeader>
          <div className="about-modal-article">
            <p className="about-modal-intro"><RichText>{article.introduction}</RichText></p>
            {article.sections.map((section, index) => (
              <section key={section.title} className="about-modal-section">
                <h3><span aria-hidden="true">0<L>{index + 1}</L></span><L>{section.title}</L></h3>
                <p><L>{section.body}</L></p>
              </section>
            ))}
            <div className="about-editorial-separator" aria-hidden="true"><L>{article.separator}</L></div>
            <footer className="about-modal-closing">
              <p>{article.closing.map(line => <span key={line}><L>{line}</L></span>)}</p>
            </footer>
          </div>
        </div></LocalizedProps>
      </DialogContent>
    </Dialog>
  );
}
