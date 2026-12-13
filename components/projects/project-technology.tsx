
import { L, LocalizedProps } from "@/components/ui/localized";

import Image from "next/image";
import { BrainCircuit, GitBranch, ScanText, Layers3, Network, MessagesSquare, Mail, Database, MessageSquareText } from "lucide-react";
import styles from "./project-technology.module.css";

// A shared resolver: explicit existing project assets take precedence over aliases.
const assets: Record<string, string> = {
    python: "/stack/python.svg", flask: "/stack/toolkit/flask.svg", "scikit-learn": "/stack/toolkit/scikitlearn.svg",
    java: "/stack/toolkit/java.svg", "spring boot": "/stack/toolkit/spring.svg", "spring web": "/stack/toolkit/spring.svg",
    "spring security": "/stack/toolkit/springsecurity.svg", "spring data jpa": "/stack/toolkit/spring.svg",
    hibernate: "/stack/toolkit/hibernate.svg", jwt: "/stack/toolkit/jwt.svg", angular: "/stack/toolkit/angular.svg", "angular 19": "/stack/toolkit/angular.svg",
    typescript: "/stack/typescript.svg", html5: "/stack/html5.svg", css3: "/stack/css3.svg", "css / scss": "/stack/toolkit/sass.svg", "sass / scss": "/stack/toolkit/sass.svg",
    rxjs: "/stack/toolkit/rxjs.svg", httpclient: "/stack/toolkit/angular.svg", mysql: "/stack/mysql.svg", "google maps api": "/stack/toolkit/googlemaps.svg", "stripe api": "/stack/toolkit/stripe.svg",
    github: "/stack/toolkit/github.svg",
};
export function ProjectTechnologyIcon({ name, icon, light, size = 24 }: { name: string; icon?: string; light?: boolean; size?: number }) {
    const key = name.toLowerCase(), src = icon || assets[key];
    if (src) return <LocalizedProps><Image className={light || ["flask", "github"].includes(key) ? styles.light : undefined} src={src} alt="" width={size} height={size} unoptimized data-technology-logo={name} /></LocalizedProps>;
    const Icon = /random forest|regress/.test(key) ? GitBranch : /bert|machine learning/.test(key) ? BrainCircuit : /sentiment/.test(key) ? MessageSquareText : /nlp|natural language|text processing/.test(key) ? ScanText : /classif/.test(key) ? Layers3 : /websocket/.test(key) ? MessagesSquare : /email|e-mail/.test(key) ? Mail : /jpa|jdbc|data/.test(key) ? Database : Network;
    return <Icon size={size} strokeWidth={1.5} aria-hidden data-technology-concept={name} />;
}
export function ProjectTechnology({ technology, enhanced = false }: { technology: { name: string; icon?: string; light?: boolean }; enhanced?: boolean }) {
    return <li className={enhanced ? styles.technology : undefined}>{/* Preserve approved explicit asset rendering; resolve missing identifiers consistently. */}<ProjectTechnologyIcon {...technology} size={enhanced ? 24 : 18} /><L>{technology.name}</L></li>;
}
