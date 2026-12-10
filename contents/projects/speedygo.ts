import type { ProjectItem } from "@/types/project";

// Sources: SpeedyGo integrated-project report, sections 2.3, 3.3 and 4.3; BERT/scikit-learn: author's CV.
export const speedygoProject: ProjectItem = {
    id: "speedygo", slug: "speedygo-intelligent-mobility", number: "03", title: "SpeedyGo", year: "2025",
    company: "ESPRIT — Integrated Engineering Project", role: "AI & Software Engineer — Team Project", projectType: "Collaborative Engineering Project · Team of 5", status: "Functional academic engineering application",
    category: "Applied AI · Intelligent Mobility · Full-Stack Engineering", description: "A unified mobility and logistics platform connecting trip booking, carpooling and parcel delivery with predictive pricing, sentiment analysis and intelligent service operations.",
    image: "/projects/speedygo/HomePage.webp", stack: ["Angular", "Spring Boot", "Python", "Flask", "Random Forest", "NLP", "MySQL", "Google Maps API"],
    caseStudy: {
        subtitle: "Intelligence in motion.",
        editorial: {
            label: "Selected project / 003", title: "SpeedyGo — Intelligent Mobility & Logistics Platform", coverAlt: "SpeedyGo demonstration home interface",
            overviewHeading: "Intelligence in motion.", challengeHeading: "Mobility, without fragmentation.", solutionHeading: "One ecosystem. Connected journeys.",
            galleryHeading: "Every journey, connected.", galleryDescription: "Eight application interfaces, from planning a journey to managing the services behind it.",
            capabilitiesHeading: "More than a ride.", engineeringHeading: "The engineering behind every journey.", architectureSubtitle: "Angular interfaces, Spring Boot services and dedicated Python intelligence.",
            contributionHeading: "Building intelligence together.", contributionIntro: "As an AI & Software Engineer within a five-person ESPRIT team, I contributed to a platform combining applied AI, modular backend services and interactive mobility experiences. The capabilities below describe the team's integrated engineering work.",
            technologiesHeading: "Technology that moves.", resultsHeading: "Built for connected mobility.", limitationsHeading: "The road ahead.",
            footer: "Academic team project — demonstration data; private project report.",
            assetNote: "Demonstration interfaces: names, routes, prices, dates, account activity and dashboard counts are illustrative, not actual journeys or verified business results. Phone numbers and precise form/history addresses have been permanently removed from the published image copies. Map attribution is retained. Some source captures contain stacked interfaces.",
        },
        overview: [
            "SpeedyGo brings trips, shared rides and parcel delivery into one connected mobility ecosystem. Developed as a collaborative ESPRIT integrated engineering project, it combines full-stack software engineering with practical machine learning and NLP capabilities.",
            "An Angular application connects users, drivers and administrators through Spring Boot services and MySQL persistence. Dedicated Python services support parcel price estimation, while sentiment analysis and complaint classification add intelligence to the service experience.",
        ],
        challenge: "Fragmented transport and delivery tools make it difficult to coordinate journeys, understand prices and maintain visibility across services. The engineering challenge was to connect these workflows while supporting role-specific operations and meaningful feedback.",
        solution: "A modular platform unifies route planning, trip booking, carpool offers, parcel delivery, payments and operational tools. Three independent AI capabilities address parcel pricing, review sentiment and complaint severity, with people retaining operational decisions.",
        gallery: [
            { id: "home", src: "/projects/speedygo/HomePage.webp", width: 1362, height: 647, title: "Intelligent mobility, unified.", description: "One entry point for trip booking, carpooling, parcels, subscriptions and connected services. Nearby-driver and delivery counters are demonstration content, not achieved platform metrics." },
            { id: "trip", src: "/projects/speedygo/trip.webp", width: 1414, height: 1235, title: "Interactive trip planning.", description: "Choose departure and destination, explore a Google Maps route, select a driver and review trip details. Trip fare uses distance and duration; it is separate from the parcel regression model." },
            { id: "parcel", src: "/projects/speedygo/parcel.webp", width: 1330, height: 638, title: "Predictive parcel pricing.", description: "Parcel weight and category are sent through Spring Boot to a Python Flask API running a Random Forest Regressor. The returned price estimate is displayed in Angular. Published contact fields are sanitized." },
            { id: "feedback", src: "/projects/speedygo/feedback.webp", width: 1327, height: 630, title: "Understanding the passenger experience.", description: "Collect ratings and written trip reviews. The NLP capability analyzes review sentiment and supports automatic rating and categorization; the interface itself is not evidence of prediction accuracy." },
            { id: "complaints", src: "/projects/speedygo/complaints.webp", width: 1330, height: 632, title: "Intelligent complaint prioritization.", description: "Complaint text is classified as High, Medium or Low severity, helping administrators prioritize their review and resolution queue. Human review remains part of service handling." },
            { id: "carpool", src: "/projects/speedygo/carpool.webp", width: 1918, height: 867, title: "Personalized shared mobility.", description: "Carpool suggestions use previous carpool activity, with activity-based ordering of offers. The report does not establish a neural recommendation model or collaborative filtering." },
            { id: "tracking", src: "/projects/speedygo/tracking.webp", width: 1414, height: 1318, title: "Connected vehicle tracking.", description: "A route is divided into nine checkpoints. Drivers explicitly mark progress; reached statuses are persisted in vehicle history. These connected views do not represent autonomous continuous GPS telemetry." },
            { id: "admin", src: "/projects/speedygo/admin.webp", width: 1332, height: 643, title: "Operational intelligence.", description: "An administrative view of platform users, trips, carpools, parcels and popular locations. All displayed counts are illustrative application data, not verified usage or business outcomes." },
        ],
        features: [],
        architecture: {
            nodes: [
                { id: "presentation", label: "Presentation", accent: "#b7a39a", technologies: ["Angular", "TypeScript", "HTML5", "CSS3", "RxJS", "Angular HttpClient"], description: "Angular 19 renders role-specific interfaces using an MVVM approach. HttpClient and RxJS coordinate REST/JSON requests and dynamic UI updates." },
                { id: "application", label: "Application", accent: "#adc198", technologies: ["Java", "Spring Boot", "Spring Security", "JWT", "REST APIs"], description: "Controllers, business services and repositories separate responsibilities. Spring Web exposes secured REST APIs on embedded Tomcat; JWT and Spring Security support role-based access and the backend coordinates the Flask pricing service." },
                { id: "intelligence", label: "AI services", accent: "#a3b8ca", technologies: ["Python", "Flask", "Random Forest Regressor", "NLP"], description: "A stateless Flask REST API exposes the documented parcel regression model. Review sentiment and complaint classification are separate AI capabilities, not sequential stages of one model. Their precise deployment topology is not specified." },
                { id: "data", label: "Persistence", accent: "#a3b5c7", technologies: ["MySQL", "JPA", "Hibernate", "JDBC"], description: "Spring Data JPA/Hibernate repositories persist accounts, journeys, parcels and operational records in MySQL through JDBC, including driver-updated checkpoint statuses and vehicle travel history." },
                { id: "external", label: "External services", accent: "#c6af8f", technologies: ["Google Maps API", "Stripe API", "Email notifications"], description: "Google Maps supports map rendering and route information. Stripe provides the implemented payment integration. Email supports account recovery and SOS messages to predefined contacts; it does not provide emergency dispatch." },
                { id: "realtime", label: "Communication", accent: "#b5a5c5", technologies: ["WebSocket"], description: "Bidirectional WebSocket messaging connects application users and drivers. Checkpoint tracking is explicitly updated by the driver and persisted by the backend; no IoT or continuous GPS system is claimed." },
            ],
            connections: [
                { from: "presentation", to: "application", label: "REST/JSON requests and responses · JWT authentication" },
                { from: "application", to: "intelligence", label: "Parcel weight/category → Flask; estimated price returned · internal API-key boundary" },
                { from: "application", to: "data", label: "Spring Data JPA / Hibernate over JDBC" },
                { from: "application", to: "external", label: "Application integrations: route information, payment and email workflows" },
                { from: "application", to: "realtime", label: "Bidirectional application messaging" },
            ],
            note: "Simplified logical relationships from report section 2.3, not a deployment or exact external API call map. The Angular UI renders maps; Spring Boot coordinates business workflows. Request arrows include returned responses. No container, cloud, broker or autonomous GPS deployment is inferred.",
        },
        mobility: {
            domains: [
                { name: "Intelligent mobility", title: "Journeys that connect.", description: "Plan, request and manage individual and shared journeys within one application.", features: ["Interactive maps and route planning", "Distance- and duration-based trip fares", "Driver selection, acceptance and cancellation", "Carpool offers and participation", "History-based carpool recommendations", "Post-journey ratings"] },
                { name: "Smart logistics", title: "Delivery with intelligence.", description: "Connect parcel creation and pricing with practical delivery operations.", features: ["Parcel weight and category entry", "Random Forest regression price estimates", "Driver assignment", "Pending, shipped and delivered statuses", "Damage reporting with photos", "PDF delivery notes"] },
                { name: "Connected operations", title: "Visibility across services.", description: "A shared operational foundation for administrators and assigned drivers.", features: ["Vehicle management and route maps", "Nine driver-updated checkpoints", "Persisted vehicle travel history", "Administrative dashboards and statistics", "Partner and commission management", "Events and subscriptions"] },
                { name: "Service experience & safety", title: "Support throughout the journey.", description: "Feedback and communication tools help people review issues and coordinate services.", features: ["NLP review sentiment and automatic rating", "Complaint severity classification and human review", "WebSocket chat and application notifications", "Stripe payments", "JWT authentication and role-based access", "SOS email and location sharing with predefined contacts; no emergency dispatch"] },
            ],
            engines: [
                { name: "Predictive pricing", title: "Predicting the cost of delivery.", method: "Supervised learning · Regression", description: "A Random Forest Regressor learns pricing patterns from historical parcel data. Its documented inputs are parcel weight and category; the output is a continuous price estimate.", stages: ["Weight + category", "Angular form", "Spring Boot service", "Python Flask API", "Random Forest Regressor", "Price displayed in Angular"], note: "The report verifies the model family and Flask integration. The CV also lists scikit-learn. Training size, tree count, hyperparameters, exact aggregation implementation and evaluation metrics are not documented; none is inferred. This is separate from trip fare calculation." },
                { name: "Sentiment analysis", title: "Turning feedback into insight.", method: "Natural language processing · Sentiment analysis", description: "Written trip reviews are analyzed to categorize feedback and support automatic ratings and service-quality insights. The author's CV identifies BERT for the review-analysis module; the project report describes NLP sentiment analysis.", stages: ["Trip review", "Text processing", "Sentiment analysis", "Automatic rating", "Feedback categorization", "Service insight"], note: "BERT is identified in the CV, but no checkpoint, tokenizer, fine-tuning procedure, rating conversion or model benchmark is available. This diagram explains responsibilities, not a verified internal computation graph." },
                { name: "Complaint classification", title: "Prioritizing what matters.", method: "Text classification · Severity", description: "Complaint text is analyzed and assigned a High, Medium or Low severity so administrators can address the most urgent issues first.", stages: ["Complaint text", "AI text analysis", "Severity classification", "High / Medium / Low", "Prioritized admin queue", "Human review and resolution"], note: "The report verifies severity categories and administrative prioritization. The exact classifier and its training/evaluation details are unspecified. No BERT, Random Forest or LLM classifier is assumed for complaints." },
            ],
            publication: "https://www.linkedin.com/feed/update/urn:li:activity:7327251133775732738/",
        },
        contribution: [
            "Collaborative integration of mobility, delivery and service-management workflows within a modular Angular / Spring Boot application.",
            "Applied AI capabilities spanning parcel regression, review sentiment analysis and complaint prioritization, connected to practical user experiences.",
            "Engineering scope covering REST APIs, role-based security, persistence, mapping, payments and real-time communication.",
            "Team: Ahlem Bouchahoua, Syrine Klai, Cyrine Gabsi, Amin Louati and Med Mehdi Chihi. Supervision: Ghassen Hamouda and Mohamed Khaled Hamrouni.",
        ],
        technologyGroups: [
            { name: "AI & Machine Learning", technologies: [{ name: "Python", icon: "/stack/python.svg" }, { name: "Flask" }, { name: "Random Forest Regressor" }, { name: "scikit-learn" }, { name: "BERT · review sentiment" }, { name: "NLP" }, { name: "Text classification" }] },
            { name: "Backend Engineering", technologies: [{ name: "Java" }, { name: "Spring Boot" }, { name: "Spring Web" }, { name: "Spring Security" }, { name: "REST APIs" }, { name: "JWT" }, { name: "Spring Data JPA" }, { name: "Hibernate" }, { name: "WebSocket" }] },
            { name: "Frontend Engineering", technologies: [{ name: "Angular 19" }, { name: "TypeScript" }, { name: "HTML5" }, { name: "CSS3" }, { name: "Sass / SCSS" }, { name: "RxJS" }, { name: "HttpClient" }] },
            { name: "Data & Connected Services", technologies: [{ name: "MySQL" }, { name: "Google Maps API" }, { name: "Stripe API" }, { name: "Email notifications" }] },
        ],
        results: [{ value: "3", label: "Independent AI capabilities" }, { value: "3", label: "Principal roles · User, Driver, Administrator" }, { value: "5", label: "Engineering team members" }, { value: "9", label: "Driver-updated route checkpoints" }],
        validationContext: "These indicators describe documented engineering scope, not measured model accuracy or business performance. The report demonstrates functional application workflows; dashboard counters, displayed prices and ratings are sample data. Concurrency, user-volume and response-time targets are requirements rather than verified achievements.",
        limitations: ["Formal regression and NLP benchmarks remain to be established with representative datasets and documented evaluation procedures.", "Production preparation requires load testing, operational hardening and validation beyond the academic application. Continuous vehicle telemetry and custom AI route optimization are future work, not implemented capabilities.", "The report documents a team outcome; a complete individual module allocation has not been established. Model checkpoints, training configurations and precise complaint-classifier details are unavailable."],
    },
};
