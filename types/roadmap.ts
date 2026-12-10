export type RoadmapItem = {
    id: string;
    year: string;
    description: string;
    label: string;
    heading: string;
    organization: string;
    logo?: string;
    qualification: string;
    period?: string;
    distinction?: string;
    stack: { name: string; key: string; icon?: string; technology?: boolean }[];
    achievement?: { qualification: string; specialization: string; institution: string; distinction: string };
    availability?: string;
    emphasis?: boolean;
};
