
import { L, LocalizedProps } from "@/components/ui/localized";

import Image from "next/image";
import { Network, Workflow, FileSearch, Layers3, MessagesSquare, FileText, ShieldCheck, Boxes, UserCheck, FileCheck2, Files, ScanText, Scissors, ListFilter, Search, MessageSquarePlus, BrainCircuit, BookOpenCheck, Database } from "lucide-react";

export const architectureIcons = { presentation: Layers3, application: Network, intelligence: BrainCircuit, data: Database, governance: ShieldCheck, retrieval: Search, realtime: MessagesSquare, external: Network };
export const agentIcons = [Workflow, FileSearch, Layers3, MessagesSquare, FileText, ShieldCheck];
export const ingestionIcons = [Files, ListFilter, Scissors, Boxes, Database];
export const generationIcons = [MessagesSquare, ShieldCheck, ScanText, Search, MessageSquarePlus, BrainCircuit, BookOpenCheck];

const marks: Record<string, string> = {
    React: "/stack/react.svg", TypeScript: "/stack/typescript.svg", "Tailwind CSS": "/stack/tailwindcss.svg",
    Python: "/stack/python.svg", FastAPI: "/stack/toolkit/fastapi.svg", LangChain: "/stack/toolkit/langchain.svg",
    "Azure OpenAI GPT-4o": "/stack/toolkit/azure-openai.svg", "Azure SQL": "/stack/toolkit/azure-sql.svg",
    "Blob Storage": "/stack/toolkit/azure-blob.svg", "Entra ID": "/stack/toolkit/entra.svg", "Azure AI Search": "/stack/toolkit/azure-search.svg",
    Angular: "/stack/toolkit/angular.svg", Java: "/stack/toolkit/java.svg", "Spring Boot": "/stack/toolkit/spring.svg", MySQL: "/stack/mysql.svg",
    spaCy: "/stack/toolkit/spacy.svg", "Sentence Transformers": "/stack/toolkit/sentence-transformers.svg", "scikit-learn": "/stack/toolkit/scikitlearn.svg",
    HTML5: "/stack/html5.svg", CSS3: "/stack/css3.svg", RxJS: "/stack/toolkit/rxjs.svg", JWT: "/stack/toolkit/jwt.svg", Hibernate: "/stack/toolkit/hibernate.svg",
};
const concepts: Record<string, typeof Network> = { "Business rules": FileCheck2, "Human review": UserCheck, "Quality Gate": FileCheck2, "Document export": FileText, "Audit log": ShieldCheck, Chunking: Scissors, Embeddings: Boxes, "Microsoft Graph": Network, "REST APIs": Network };

export function TechnologyMarks({ names, className }: { names: string[]; className?: string }) {
    return <span className={className}>{names.map(name => {
        const Icon = concepts[name] || Network;
        return <LocalizedProps key={name}><span key={name} title={name}>{marks[name] ? <LocalizedProps><Image src={marks[name]} alt="" width={18} height={18} unoptimized /></LocalizedProps> : <Icon size={17} strokeWidth={1.4} aria-hidden="true" />}<span><L>{name}</L></span></span></LocalizedProps>;
    })}</span>;
}
