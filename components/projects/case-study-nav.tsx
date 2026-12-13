"use client";
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/providers/language-provider';
import { useMediaQuery } from '@/hooks/use-media-query';
import LanguageSwitcher from '@/components/widgets/language-switcher';
import styles from './case-study-nav.module.css';
const chapters=[['overview','Overview'],['interfaces','Application'],['capabilities','AI Features'],['engineering','Architecture'],['contribution','My Contribution'],['validation','Results']] as const;
export default function CaseStudyNav(){
 const {t}=useLanguage(),reduced=useMediaQuery('(prefers-reduced-motion: reduce)');
 const nav=useRef<HTMLElement>(null),[active,setActive]=useState('overview');
 useEffect(()=>{const root=nav.current?.closest('[data-case-study]')?.parentElement;if(!root)return;let frame=0;
  const update=()=>{const top=root.getBoundingClientRect().top+(nav.current?.offsetHeight||64)+32;let current='overview';for(const [id] of chapters){const section=root.querySelector('#project-'+id);if(section&&section.getBoundingClientRect().top<=top)current=id;}if(root.scrollTop+root.clientHeight>=root.scrollHeight-4)current='validation';setActive(current);};
  const scroll=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};root.addEventListener('scroll',scroll,{passive:true});update();return()=>{root.removeEventListener('scroll',scroll);cancelAnimationFrame(frame);};
 },[]);
 useEffect(()=>{const link=nav.current?.querySelector<HTMLElement>('[aria-current=location]');const track=link?.parentElement;if(link&&track){const left=link.offsetLeft-track.offsetLeft;if(left<track.scrollLeft)track.scrollTo({left,behavior:reduced?'instant':'smooth'});else if(left+link.offsetWidth>track.scrollLeft+track.clientWidth)track.scrollTo({left:left+link.offsetWidth-track.clientWidth,behavior:reduced?'instant':'smooth'});}},[active,reduced]);
 function go(id:string){const root=nav.current?.closest('[data-case-study]')?.parentElement,section=root?.querySelector<HTMLElement>('#project-'+id);if(!root||!section)return;setActive(id);root.scrollTo({top:root.scrollTop+section.getBoundingClientRect().top-root.getBoundingClientRect().top-(nav.current?.offsetHeight||64)-20,behavior:reduced?'instant':'smooth'});section.focus({preventScroll:true});}
 return <nav ref={nav} className={styles.nav} aria-label={t('Case study chapters')} data-case-navigation><div className={styles.track} data-lenis-prevent>{chapters.map(([id,label])=><button key={id} type="button" aria-current={active===id?'location':undefined} onClick={()=>go(id)}>{t(label)}</button>)}</div><LanguageSwitcher/></nav>;
}
