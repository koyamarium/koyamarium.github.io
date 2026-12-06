"""Export the tea guide into the current koyamarium GitHub Pages Kitchen.

Usage: python3 -B scripts/export-japanese-kitchen.py --source /path/to/dist --target /path/to/website
Only tea files are copied; existing recipes and other Kitchen updates are preserved.
"""
import argparse
from html import escape
from pathlib import Path
import re
import shutil
import xml.etree.ElementTree as ET

ORIGIN = 'https://koyamarium.github.io'


def export(source, target):
    assert (source / 'tea/index.html').is_file(), 'Missing source tea page'
    assert (target / '.git').exists(), 'Target must be the website checkout'
    assert (target / 'sitemap.xml').is_file(), 'Missing website sitemap index'
    output = target / 'kitchen'
    assert (output / 'index.html').is_file(), 'Missing existing Kitchen homepage'
    for rel in (Path('tea/index.html'), Path('assets/tea.css'), Path('assets/tea-cups.svg')):
        item = source / rel
        assert item.is_file() and not item.is_symlink(), f'Missing tea file: {rel}'
        dest = output / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        if item.suffix == '.html':
            text = item.read_text(encoding='utf-8')
            text = re.sub(r'<meta\s+name=[\"\']robots[\"\']\s+content=[\"\']noindex[\"\']\s*/?>\s*', '', text, flags=re.I)
            url = ORIGIN + '/kitchen/' + (str(rel.parent) + '/' if str(rel.parent) != '.' else '')
            text = text.replace('</head>', f'<link rel="canonical" href="{escape(url, quote=True)}">\n</head>')
            dest.write_text(text, encoding='utf-8')
        else:
            shutil.copyfile(item, dest)
    homepage = output / 'index.html'
    text = homepage.read_text(encoding='utf-8')
    if 'href="tea/"' not in text:
        nav = '<a href="bento/">Bento</a>'
        assert nav in text, 'Kitchen navigation changed; inspect it before exporting'
        text = text.replace(nav, nav + '<a href="tea/">Tea</a>', 1)
    if 'id="tea"' not in text:
        original = (source / 'index.html').read_text(encoding='utf-8')
        start = original.index('<section class="band" id="tea">')
        end = original.index('</section>', start) + len('</section>')
        text = text.replace('</main>', original[start:end] + '\n</main>', 1)
    homepage.write_text(text, encoding='utf-8')
    pages = [ORIGIN + '/kitchen/' + (str(p.relative_to(output).parent) + '/' if p.parent != output else '')
             for p in sorted(output.rglob('index.html'))]
    sitemap_url = ORIGIN + '/kitchen/sitemap.xml'
    ns = 'http://www.sitemaps.org/schemas/sitemap/0.9'
    ET.register_namespace('', ns)
    urlset = ET.Element(f'{{{ns}}}urlset')
    for url in pages:
        ET.SubElement(ET.SubElement(urlset, f'{{{ns}}}url'), f'{{{ns}}}loc').text = url
    ET.indent(urlset, space='  ')
    ET.ElementTree(urlset).write(output / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    index_path = target / 'sitemap.xml'
    index = ET.parse(index_path)
    if sitemap_url not in [n.text for n in index.findall(f'.//{{{ns}}}loc')]:
        ET.SubElement(ET.SubElement(index.getroot(), f'{{{ns}}}sitemap'), f'{{{ns}}}loc').text = sitemap_url
        ET.indent(index, space='  ')
        index.write(index_path, encoding='utf-8', xml_declaration=True)
    (target / 'scripts').mkdir(exist_ok=True)
    script_dest = target / 'scripts/export-japanese-kitchen.py'
    if Path(__file__).resolve() != script_dest.resolve():
        shutil.copyfile(__file__, script_dest)
    print(f'Exported the tea guide; preserved existing Kitchen content; indexed {len(pages)} pages.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, required=True)
    parser.add_argument('--target', type=Path, required=True)
    args = parser.parse_args()
    export(args.source.resolve(), args.target.resolve())
