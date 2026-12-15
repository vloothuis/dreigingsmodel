#!/usr/bin/env python3
"""Maakt van src/ één bestand: dreigingsmodel.html. Dezelfde bron geeft steeds hetzelfde bestand."""
import base64, hashlib, json, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
DELEN = ['basis', 'model', 'bestand', 'uitleg', 'schermen', 'pdf', 'opslag', 'actueel', 'bedreigingen', 'agent', 'start']


def bouw():
    bron = HIER / 'src'
    letter = base64.b64encode((bron / 'lettertype' / 'overpass.woff2').read_bytes()).decode()
    stijl = (bron / 'stijl.css').read_text().replace('FONT:overpass', 'data:font/woff2;base64,' + letter)
    script = '"use strict";\n' + ''.join((bron / f'{d}.js').read_text() for d in DELEN)
    for naam in ('voorbeeld', 'startmodel'):
        model = json.dumps(json.loads((bron / f'{naam}.dreigingsmodel.json').read_text()), ensure_ascii=False, separators=(',', ':'))
        script = script.replace(f'"{naam.upper()}"', json.dumps(model, ensure_ascii=False).replace('</', '<\\/'))
    assert '</script' not in script.lower() and '<!--' not in script
    hash_ = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
    return (bron / 'index.html').read_text().replace('{{HASH}}', hash_).replace('{{STIJL}}', stijl).replace('{{SCRIPT}}', script)


if __name__ == '__main__':
    uit = HIER / 'dreigingsmodel.html'
    uit.write_text(bouw())
    print(uit, uit.stat().st_size, hashlib.sha256(uit.read_bytes()).hexdigest())
