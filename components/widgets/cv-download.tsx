"use client";

import { useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { profile } from '@/contents/profile';
import { useLanguage } from '@/providers/language-provider';
import styles from './recruiter-controls.module.css';
export default function CvDownload({className, compact=false, side='bottom'}:{className?:string;compact?:boolean;side?:'top'|'bottom'}) {
 const { dict }=useLanguage();const [open,setOpen]=useState(false);const copy=dict.cvDownload;
 return <DropdownMenu modal={false} open={open} onOpenChange={setOpen}><DropdownMenuTrigger asChild><button type="button" className={className} aria-label={copy.label} data-cv-trigger>{compact?'CV':copy.label}<Download size={16} aria-hidden/><ChevronDown size={12} aria-hidden className={styles.chevron} data-open={open}/></button></DropdownMenuTrigger><DropdownMenuContent side={side} align="start" sideOffset={9} className={styles.cvMenu} data-lenis-prevent><p className={styles.menuHeading}>{copy.heading}</p>{(['en','fr'] as const).map(locale=><DropdownMenuItem key={locale} asChild className={styles.cvOption}><a href={profile.cv[locale]} download={profile.cv[locale].split('/').pop()}><span className={styles.languageCode}>{locale.toUpperCase()}</span><span>{locale==='en'?copy.english:copy.french}<small>{copy.format}</small></span><Download size={15} aria-hidden/></a></DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
}
