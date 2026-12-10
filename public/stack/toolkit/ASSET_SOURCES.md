# Technology toolkit assets

Only public logo assets are distributed here. No CV, private report, recording, or company document is copied into this folder.

`sources.json` records the exact source URL and SHA-256 of every new SVG. Existing SVGs in the parent `public/stack` folder are reused without modifying their files.

## Sources and rights

- **Devicon**: Angular, Axios, Microsoft Azure, Docker (also used for Docker Compose), Express, FastAPI, Flask, GitHub, Hibernate, Hugging Face, Java, JWT, Kubernetes, Nginx, OAuth, RxJS, scikit-learn, Spring, Symfony, Vite and AWS. [Repository](https://github.com/devicons/devicon), [MIT license](./DEVICON-LICENSE.txt). Devicon's license does not transfer ownership of the underlying trademarks.
- **Simple Icons**: LangChain and spaCy. [Repository](https://github.com/simple-icons/simple-icons), [CC0 license](./SIMPLE-ICONS-LICENSE.txt). The original monochrome SVG geometry is retained; the source brand color is supplied as the root fill.
- **Microsoft Azure**: Azure OpenAI, Azure SQL Database, Blob Block (Azure Blob Storage), Cognitive Search (now Azure AI Search), Worker Container App (Azure Container Apps). Original SVGs extracted unchanged from Microsoft's [Azure architecture icons package](https://learn.microsoft.com/en-us/azure/architecture/icons/). [Included terms](./Microsoft_Terms_of_Use.pdf). Service names alongside the icons identify their use as toolkit documentation; no affiliation is implied.
- **Microsoft Entra**: unchanged Microsoft Entra ID color icon from the official [Entra architecture icons package](https://learn.microsoft.com/en-us/entra/architecture/architecture-icons/). The exact archive member is in `sources.json`.
- **OpenAI**: unchanged white Blossom from the official [logo download](https://cdn.openai.com/brand/openai-logos.zip), used only to identify GPT-4o. [Brand guidelines](https://openai.com/brand/). No endorsement or partnership is implied.
- **Pydantic**: unchanged transparent square SVG from the official [Pydantic brand repository](https://github.com/pydantic/brand). Brand ownership remains with Pydantic; the brand repository does not supply an explicit license file.
- **Sentence Transformers**: unchanged `docs/img/logo.svg` from the official [repository](https://github.com/UKPLab/sentence-transformers). [Repository Apache 2.0 license](./SENTENCE-TRANSFORMERS-LICENSE.txt); underlying brand rights remain with their owners.

## Existing assets reused

`../aspnet.svg` (.NET), `../bootstrap.svg`, `../css3.svg`, `../git.svg`, `../html5.svg`, `../javascript.svg`, `../laravel.svg`, `../mongodb.svg`, `../mysql.svg`, `../nextjs.svg`, `../nodejs.svg`, `../php.svg`, `../postgresql.svg`, `../python.svg`, `../react.svg`, `../tailwindcss.svg`, `../typescript.svg`.

These assets predate this change and are preserved. Next.js and dark monochrome Flask, Symfony, Express, OAuth and GitHub marks receive a scoped CSS light treatment for contrast; the other brand colors remain intact. The official OpenAI and Microsoft files are not recolored or distorted.

## Concepts and models without a supplied official mark

BERT, Random Forest, RAG, Multi-Agent Systems, Embeddings, Vector Search, Prompt Engineering, REST APIs and WebSocket use the project's installed **Lucide** line icons. These are semantic illustrations, not invented brand logos. BERT is represented by a model/brain symbol rather than an unverifiable third-party logo. Lucide retains its existing ISC license in the installed package.

## Maintenance

`scripts/prepare-toolkit-assets.py` can reacquire the selected public files. Upstream `main`/`master` resources can change; review the generated hashes and brand terms before accepting refreshed files. Runtime rendering uses only local assets and never contacts these upstream sources.
