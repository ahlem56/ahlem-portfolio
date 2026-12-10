export type ExperienceType = "project" | "academic" | "familiarity" | "foundation" | "planned";
export type ConceptIcon = "model" | "trees" | "retrieval" | "agents" | "embeddings" | "search" | "prompt" | "api" | "socket";
export type Technology = {
    id: string;
    name: string;
    icon: { src: string; light?: boolean } | { concept: ConceptIcon };
    description: string;
    experienceType: ExperienceType;
    documentedProjects?: string;
};
export type ToolkitCategory = {
    id: string;
    name: string;
    direction: "left" | "right";
    speed: number;
    technologies: Technology[];
};
