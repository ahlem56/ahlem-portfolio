"use client";

import { useRouter, usePathname } from 'next/navigation';
import { useLanguage } from '@/providers/language-provider';
import type { Locale } from '@/lib/i18n';
import styles from './recruiter-controls.module.css';
export default function LanguageSwitcher(){const {language}=useLanguage(),router=useRouter(),path=usePathname();
 function change(target:Locale){if(target===language)return;const sections=['home','about','stack','projects','roadmap','contact'];const section=sections.filter(id=>{const e=document.getElementById(id);return e&&e.getBoundingClientRect().top<innerHeight*.4}).pop()||'home';const study=document.querySelector<HTMLElement>('[data-case-study]');try{sessionStorage.setItem('locale-transition',JSON.stringify({section,y:scrollY,project:study?.dataset.caseStudy,projectScroll:study?.parentElement?.scrollTop}));sessionStorage.setItem('locale-switching','1');localStorage.setItem('portfolio-language',target);}catch{}router.push(path.replace(/^\/(en|fr)/,'/'+target)+'#'+section,{scroll:false});}
 return <div className={styles.languageSwitch} role="group" aria-label={language==='fr'?'Langue du site':'Website language'}>{(['en','fr'] as const).map(locale=><button type="button" key={locale} lang={locale} aria-label={locale==='en'?'EN — English':'FR — Français'} aria-pressed={language===locale} onClick={()=>change(locale)}>{locale.toUpperCase()}</button>)}</div>;
}
