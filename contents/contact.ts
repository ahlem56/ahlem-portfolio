import type { Locale } from "@/lib/i18n";
type ContactCopy = {
    subject: string; label: string; availability: string; headline: [string, string, string]; description: string;
    prompt: string; invitation: string; emailAction: string; copyLabel: string; copying: string; copied: string; copyError: string;
    cv: string; location: string; top: string; license: string;
};
export const contactCopy: Record<Locale, ContactCopy> = {
    en: { subject: "Portfolio Inquiry",
        label: "CONTACT", availability: "OPEN TO OPPORTUNITIES", headline: ["Great things start", "with a", "conversation."],
        description: "I'm ready to take on new engineering challenges, explore ambitious ideas, and contribute to the next generation of intelligent software.",
        prompt: "HAVE SOMETHING IN MIND?", invitation: "Let's talk.", emailAction: "Send me an email", copyLabel: "Copy email address", copying: "Copying…", copied: "Copied.", copyError: "Couldn't copy. Select the address to copy it manually.",
        cv: "Download CV", location: "Based in {country}", top: "Back to top", license: "Template license",
    },
    fr: { subject: "Prise de contact via le portfolio",
        label: "CONTACT", availability: "OUVERTE AUX OPPORTUNITÉS", headline: ["Les belles idées", "naissent d’une", "conversation."],
        description: "Je suis prête à relever de nouveaux défis techniques, à explorer des idées ambitieuses et à contribuer à la prochaine génération de logiciels intelligents.",
        prompt: "UNE IDÉE EN TÊTE ?", invitation: "Parlons-en.", emailAction: "M’envoyer un e-mail", copyLabel: "Copier l’adresse e-mail", copying: "Copie en cours…", copied: "Copié.", copyError: "La copie a échoué. Sélectionnez l’adresse pour la copier manuellement.",
        cv: "Télécharger mon CV", location: "Basée en {country}", top: "Retour en haut", license: "Licence du modèle",
    },
};
