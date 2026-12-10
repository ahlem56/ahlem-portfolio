import type { ExperienceType, Technology, ToolkitCategory, ConceptIcon } from "@/types/toolkit";

const audit = "AI audit platform · PwC internship";
const recruitment = "SmartCruit · MEDIANET internship";
const qa = "Q&A platform · MEDIANET internship";
const mobility = "SpeedyGo · academic team project";
const logo = (name: string, asset: string, description: string, experienceType: ExperienceType = "familiarity", documentedProjects?: string, light = false): Technology => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name,
    icon: { src: `/stack/${asset}.svg`, light }, description, experienceType, documentedProjects,
});
const concept = (name: string, icon: ConceptIcon, description: string, experienceType: ExperienceType, documentedProjects?: string): Technology => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, icon: { concept: icon }, description, experienceType, documentedProjects,
});

export const experienceLabels: Record<ExperienceType, string> = {
    project: "Project experience", academic: "Academic project", familiarity: "Toolkit familiarity",
    foundation: "Cloud foundations", planned: "Architecture preparation",
};

export const toolkit: ToolkitCategory[] = [
    { id: "ai", name: "AI & Machine Learning", direction: "left", speed: 32, technologies: [
        logo("LangChain", "toolkit/langchain", "LLM orchestration and multi-agent workflows.", "project", audit),
        logo("Azure OpenAI", "toolkit/azure-openai", "Context-aware AI assistance and report generation.", "project", audit),
        logo("GPT-4o", "toolkit/openai", "Language-model assistance within the audit platform.", "project", audit),
        logo("Hugging Face", "toolkit/huggingface", "Familiarity with pretrained models and the NLP ecosystem."),
        concept("BERT", "model", "NLP and sentiment analysis within an academic team project.", "academic", mobility),
        logo("spaCy", "toolkit/spacy", "NLP processing for recruitment workflows.", "project", recruitment),
        logo("Sentence Transformers", "toolkit/sentence-transformers", "Semantic embeddings and CV-to-job matching.", "project", recruitment),
        logo("scikit-learn", "toolkit/scikitlearn", "Machine-learning pipelines and model evaluation.", "project", recruitment),
        concept("Random Forest", "trees", "Classification models for recruitment workflows.", "project", recruitment),
        concept("Retrieval-Augmented Generation (RAG)", "retrieval", "Grounding AI responses in retrieved audit documents.", "project", audit),
        concept("Multi-Agent Systems", "agents", "Coordinated agents for intelligent audit workflows.", "project", audit),
        concept("Embeddings", "embeddings", "Semantic representations for matching and retrieval.", "project", "SmartCruit · AI audit platform"),
        concept("Vector Search", "search", "Semantic retrieval for document-grounded assistance.", "project", audit),
        concept("Prompt Engineering", "prompt", "Structured prompts for context-aware AI workflows.", "project", audit),
    ] },
    { id: "backend", name: "Backend Engineering", direction: "right", speed: 35, technologies: [
        logo("Python", "python", "AI services, NLP pipelines and backend integration.", "project", "SmartCruit · AI audit platform"),
        logo("FastAPI", "toolkit/fastapi", "Python APIs and AI service integration.", "project", audit),
        logo("Java", "toolkit/java", "Backend applications and business logic.", "project", recruitment),
        logo("Spring Boot", "toolkit/spring", "Java backend applications and business logic.", "project", recruitment),
        logo("Flask", "toolkit/flask", "Python model-serving APIs within an academic team project.", "academic", mobility, true),
        logo("PHP", "php", "Server-side application development.", "project", qa),
        logo("Laravel", "laravel", "Backend features for a question-and-answer platform.", "project", qa),
        logo("Symfony", "toolkit/symfony", "Web application development for an e-learning project.", "academic", "E-learning platform", true),
        logo("Node.js", "nodejs", "Familiarity with JavaScript server-side development."),
        logo("Express.js", "toolkit/express", "Familiarity with lightweight Node.js APIs.", "familiarity", undefined, true),
        logo(".NET", "aspnet", "Familiarity with the .NET application ecosystem."),
        logo("Pydantic", "toolkit/pydantic", "Familiarity with typed validation and Python data models."),
        logo("Hibernate / JPA", "toolkit/hibernate", "Familiarity with Java persistence and object-relational mapping."),
        concept("REST APIs", "api", "Service contracts connecting backend applications and interfaces.", "project", "SmartCruit · AI audit platform"),
        concept("WebSocket", "socket", "Real-time communication in an academic team project.", "academic", mobility),
        logo("JWT", "toolkit/jwt", "Token-based authentication in recruitment services.", "project", recruitment),
        logo("OAuth 2.0", "toolkit/oauth", "Enterprise authentication flows and delegated access.", "project", audit, true),
    ] },
    { id: "frontend", name: "Frontend Engineering", direction: "left", speed: 30, technologies: [
        logo("React", "react", "Interactive interfaces for AI and web applications.", "project", "AI audit platform · Q&A platform"),
        logo("Angular", "toolkit/angular", "Structured interfaces for recruitment workflows.", "project", recruitment),
        logo("TypeScript", "typescript", "Typed frontend development for the audit platform.", "project", audit),
        logo("Next.js", "nextjs", "Familiarity with React application architecture and rendering.", "familiarity", undefined, true),
        logo("JavaScript", "javascript", "Client-side interactions and application interfaces.", "project", qa),
        logo("Tailwind CSS", "tailwindcss", "Familiarity with utility-based interface styling."),
        logo("HTML5", "html5", "Semantic structure for web interfaces.", "project", qa),
        logo("CSS3", "css3", "Responsive layouts and interface styling.", "project", qa),
        logo("Bootstrap", "bootstrap", "Responsive components for the Q&A platform.", "project", qa),
        logo("Axios", "toolkit/axios", "HTTP requests connecting the interface to backend services.", "project", qa),
        logo("Vite", "toolkit/vite", "Familiarity with frontend development and build tooling."),
        logo("RxJS", "toolkit/rxjs", "Familiarity with observable streams and reactive interfaces."),
    ] },
    { id: "data", name: "Databases & Storage", direction: "right", speed: 33, technologies: [
        logo("MySQL", "mysql", "Relational data storage for recruitment and web applications.", "project", "SmartCruit · Q&A platform"),
        logo("PostgreSQL", "postgresql", "Familiarity with relational data modeling and SQL."),
        logo("MongoDB", "mongodb", "Familiarity with document-oriented data storage."),
        logo("Azure SQL Database", "toolkit/azure-sql", "Managed relational storage for the audit platform.", "project", audit),
        logo("Azure Blob Storage", "toolkit/azure-blob", "Document and file storage for audit workflows.", "project", audit),
        logo("Azure AI Search", "toolkit/azure-search", "Search & retrieval service: document retrieval and mission-scoped RAG.", "project", audit),
    ] },
    { id: "cloud", name: "Cloud & DevOps", direction: "left", speed: 31, technologies: [
        logo("Microsoft Azure", "toolkit/azure", "Cloud services supporting the intelligent audit platform.", "project", audit),
        logo("Docker", "toolkit/docker", "Reproducible application environments and containerization.", "project", audit),
        logo("Docker Compose", "toolkit/docker", "Familiarity with coordinating local multi-container environments."),
        logo("Kubernetes", "toolkit/kubernetes", "Familiarity with container orchestration concepts."),
        logo("Nginx", "toolkit/nginx", "Familiarity with reverse-proxy and web-serving configuration."),
        logo("Azure Container Apps", "toolkit/azure-container-apps", "Deployment target considered during architecture preparation; not a completed production deployment.", "planned"),
        logo("Microsoft Entra ID", "toolkit/entra", "Enterprise authentication and access control.", "project", audit),
        logo("Git", "git", "Version control across internship and academic applications.", "project", "Internship & academic projects"),
        logo("GitHub", "toolkit/github", "Repository hosting and collaborative source management.", "familiarity", undefined, true),
        logo("AWS Foundations", "toolkit/aws", "Foundational knowledge of AWS cloud services and concepts.", "foundation"),
    ] },
];
