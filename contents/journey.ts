import type { Locale } from "@/lib/i18n";
export type LearningGroup = { id: string; issuer: string; logo: string; qualifications: string[] };
export const learningGroups: LearningGroup[] = [
    { id: "nvidia", issuer: "NVIDIA", logo: "/journey/nvidia.svg", qualifications: ["Fundamentals of Deep Learning", "Evaluation & Customization of LLMs", "AI for Anomaly Detection", "Transformer-Based NLP Applications"] },
    { id: "aws", issuer: "AWS", logo: "/stack/toolkit/aws.svg", qualifications: ["AWS Cloud Foundations"] },
    { id: "cisco", issuer: "Cisco", logo: "/journey/cisco.svg", qualifications: ["CCNA 1"] },
];
export const journeyCopy: Record<Locale, { title: string; ending: string; achievement: string; learningLabel: string; learningHeading: string; completed: string; preparation: string; currentLabel: string; training: string; foundation: string; coursework: string }> = {
    en: { title: "MY JOURNEY", ending: "The journey continues.", achievement: "Academic achievement", learningLabel: "CERTIFICATIONS & CONTINUOUS LEARNING", learningHeading: "Never done learning.", completed: "Completed", preparation: "In Progress — Exam Preparation", currentLabel: "Currently learning", training: "Completed technical training", foundation: "Foundational cloud training", coursework: "Networking coursework" },
    tr: { title: "YOLCULUĞUM", ending: "Yolculuk devam ediyor.", achievement: "Akademik başarı", learningLabel: "SERTİFİKALAR VE SÜREKLİ ÖĞRENME", learningHeading: "Öğrenmek hiç bitmez.", completed: "Tamamlandı", preparation: "Devam Ediyor — Sınav Hazırlığı", currentLabel: "Şu anda öğreniyorum", training: "Tamamlanan teknik eğitimler", foundation: "Temel bulut eğitimi", coursework: "Ağ teknolojileri eğitimi" },
};
