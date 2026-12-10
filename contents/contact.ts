import type { Locale } from "@/lib/i18n";
type ContactCopy = {
    label: string; availability: string; headline: [string, string, string]; description: string;
    prompt: string; invitation: string; emailAction: string; copyLabel: string; copying: string; copied: string; copyError: string;
    cv: string; location: string; top: string; license: string;
};
export const contactCopy: Record<Locale, ContactCopy> = {
    en: {
        label: "CONTACT", availability: "OPEN TO OPPORTUNITIES", headline: ["Great things start", "with a", "conversation."],
        description: "I'm ready to take on new engineering challenges, explore ambitious ideas, and contribute to the next generation of intelligent software.",
        prompt: "HAVE SOMETHING IN MIND?", invitation: "Let's talk.", emailAction: "Send me an email", copyLabel: "Copy email address", copying: "Copying…", copied: "Copied.", copyError: "Couldn't copy. Select the address to copy it manually.",
        cv: "Download CV", location: "Based in {country}", top: "Back to top", license: "Template license",
    },
    tr: {
        label: "İLETİŞİM", availability: "YENİ FIRSATLARA AÇIĞIM", headline: ["Harika şeyler", "bir", "sohbetle başlar."],
        description: "Yeni mühendislik zorluklarını üstlenmeye, iddialı fikirleri keşfetmeye ve yeni nesil akıllı yazılımlara katkıda bulunmaya hazırım.",
        prompt: "AKLINIZDA BİR FİKİR Mİ VAR?", invitation: "Konuşalım.", emailAction: "Bana e-posta gönderin", copyLabel: "E-posta adresini kopyala", copying: "Kopyalanıyor…", copied: "Kopyalandı.", copyError: "Kopyalanamadı. Adresi seçerek elle kopyalayabilirsiniz.",
        cv: "CV'yi indir", location: "{country} merkezli", top: "Başa dön", license: "Şablon lisansı",
    },
};
