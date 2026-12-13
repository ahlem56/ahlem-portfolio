"use client";

import { createContext, useContext, useMemo, useCallback, useEffect } from "react";
import { translate, type Translations } from "@/lib/localize";
import type { Locale } from "@/lib/i18n";
import { deepMerge } from "@/lib/utils";
import type { DictionaryType, ContentLanguageType, SharedDataType } from "@/lib/loaders";

export type ContentType = SharedDataType & ContentLanguageType;

interface LanguageContextType {
    t: (text: string) => string;
    language: Locale;
    dict: DictionaryType;
    content: ContentType;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
    translations: Translations;
    children: React.ReactNode;
    lang: Locale;
    dictionary: DictionaryType;
    contents: ContentLanguageType;
    shared: SharedDataType;
}

export function LanguageProvider({ children, lang, dictionary, contents, shared, translations }: LanguageProviderProps) {
    const content = useMemo(
        () => deepMerge(shared, contents),
        [contents, shared],
    );

    const t = useCallback((text: string) => translate(text,lang,translations),[lang,translations]);
    useEffect(() => { document.documentElement.lang=lang; try { localStorage.setItem("portfolio-language",lang); } catch {} },[lang]);
    useEffect(() => {
      let cancelled=false;
      let saved: {section:string;y:number;project?:string;projectScroll?:number}|null=null;
      try { const raw=sessionStorage.getItem('locale-transition'); if(raw) saved=JSON.parse(raw); } catch {}
      if(!saved) return;
      const position=saved;
      void document.fonts.ready.then(()=>{if(cancelled)return;requestAnimationFrame(()=>{if(cancelled)return;const section=document.getElementById(position.section);window.scrollTo({top:section?scrollY+section.getBoundingClientRect().top-90:position.y,behavior:'instant'});if(!position.project)try{sessionStorage.removeItem('locale-transition');}catch{} });});
      return ()=>{cancelled=true;};
    },[lang]);
    return (
        <LanguageContext.Provider value={{ language: lang, dict: dictionary, content, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
    return context;
}

export function useTextTranslation() { const context = useContext(LanguageContext); return context?.t ?? ((text: string) => text); }

export function ProjectTranslationScope({ translations, children }: { translations: Translations; children: React.ReactNode }) {
  const parent=useLanguage();
  const t=useCallback((text:string)=>parent.language==='fr'&&Object.prototype.hasOwnProperty.call(translations,text.trim())?translate(text,parent.language,translations):parent.t(text),[parent,translations]);
  const value=useMemo(()=>({...parent,t}),[parent,t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
