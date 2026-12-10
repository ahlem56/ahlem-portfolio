"""Download only selected public brand assets; retain provenance locally."""
import concurrent.futures
import hashlib
import json
import pathlib
import re
import urllib.request
import zipfile
import io

root = pathlib.Path(__file__).resolve().parents[1]
out = root / 'public/stack/toolkit'
out.mkdir(parents=True, exist_ok=True)

def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'PortfolioAssetSetup'}), timeout=40).read()

for filename, url in [('openai-logos.zip','https://cdn.openai.com/brand/openai-logos.zip'),('azure-icons.zip','https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip')]:
    target = root/'.next'/filename
    if not target.exists():
        target.parent.mkdir(exist_ok=True)
        target.write_bytes(fetch(url))

assets = []
def save(name, data, source, license):
    if name.endswith('.svg'):
        assert b'<svg' in data and not re.search(rb'<(?:script|foreignObject)\b', data, re.I), name
    (out / name).write_bytes(data)
    assets.append(dict(file=name, source=source, license=license, sha256=hashlib.sha256(data).hexdigest()))

devicons = 'angular axios azure docker express fastapi flask github hibernate huggingface java jwt kubernetes nginx oauth rxjs scikitlearn spring symfony vite'.split()
def devicon(slug):
    variant = 'plain' if slug == 'axios' else 'original'
    url = f'https://raw.githubusercontent.com/devicons/devicon/master/icons/{slug}/{slug}-{variant}.svg'
    save(slug+'.svg', fetch(url), url, 'Devicon MIT; underlying brand trademarks retained')
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(devicon, devicons))
for slug, color in [('langchain','7FC8FF'), ('spacy','09A3D5')]:
    url = f'https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/{slug}.svg'
    save(slug+'.svg', fetch(url).replace(b'<svg ', f'<svg fill="#{color}" '.encode(), 1), url, 'Simple Icons CC0; brand color applied to monochrome geometry')
for name, url in [
    ('pydantic.svg','https://raw.githubusercontent.com/pydantic/brand/main/pydantic-logo-square-120px-transparent.svg'),
    ('sentence-transformers.svg','https://raw.githubusercontent.com/UKPLab/sentence-transformers/main/docs/img/logo.svg'),
    ('aws.svg','https://raw.githubusercontent.com/devicons/devicon/master/icons/amazonwebservices/amazonwebservices-original.svg'),
]:
    save(name, fetch(url), url, 'Original brand asset; brand rights retained' if name != 'aws.svg' else 'Devicon MIT; AWS trademark retained')
with zipfile.ZipFile(root/'.next/openai-logos.zip') as z:
    save('openai.svg', z.read('OpenAI-logos/SVGs/OAI_OpenAI-Blossom_White.svg'), 'https://cdn.openai.com/brand/openai-logos.zip', 'OpenAI brand guidelines https://openai.com/brand/; unchanged white Blossom')
with zipfile.ZipFile(root/'.next/azure-icons.zip') as z:
    for name, needle in [('azure-openai.svg','03438-icon-service-Azure-OpenAI.svg'),('azure-search.svg','10044-icon-service-Cognitive-Search.svg'),('azure-sql.svg','10130-icon-service-SQL-Database.svg'),('azure-blob.svg','10780-icon-service-Blob-Block.svg'),('azure-container-apps.svg','02884-icon-service-Worker-Container-App.svg')]:
        member = next(p for p in z.namelist() if p.endswith(needle))
        save(name,z.read(member),'https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip#'+member,'Microsoft Azure architecture icon terms; unchanged service icon')
    (out/'Microsoft_Terms_of_Use.pdf').write_bytes(z.read(next(p for p in z.namelist() if p.endswith('Microsoft_Terms_of_Use.pdf'))))
page = fetch('https://learn.microsoft.com/en-us/entra/architecture/architecture-icons/').decode()
links = re.findall(r'href="([^"]+)"',page)
print('Entra archive links:', [link for link in links if '.zip' in link])
for link in links:
    if '.zip' not in link: continue
    try:
        archive = zipfile.ZipFile(io.BytesIO(fetch(link)))
        candidates = [p for p in archive.namelist() if p.endswith('.svg') and ('entra' in p.lower() or 'azure-ad' in p.lower())]
        print('Entra SVG candidates:', candidates)
        exact = next((p for p in candidates if p.endswith('/Microsoft Entra ID color icon.svg')), None)
        if exact:
            save('entra.svg',archive.read(exact),link+'#'+exact,'Microsoft Entra architecture icon terms; unchanged icon')
            break
    except Exception as error: print('Entra archive:',error)
assert (out/'entra.svg').exists(), 'Official Entra ID asset was not found'
for name,url in [('DEVICON-LICENSE.txt','https://raw.githubusercontent.com/devicons/devicon/master/LICENSE'),('SIMPLE-ICONS-LICENSE.txt','https://raw.githubusercontent.com/simple-icons/simple-icons/develop/LICENSE.md'),('SENTENCE-TRANSFORMERS-LICENSE.txt','https://raw.githubusercontent.com/UKPLab/sentence-transformers/main/LICENSE')]:
    (out/name).write_bytes(fetch(url))
(out/'sources.json').write_text(json.dumps(sorted(assets,key=lambda a:a['file']),indent=2),encoding='utf-8')
print('Saved',len(assets),'SVGs')
