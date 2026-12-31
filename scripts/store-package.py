"""Create a Web Store ZIP from a checked build, keeping the unpacked ID intact."""
import json
from pathlib import Path
import re
import sys
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
manifest = json.loads((dist / 'manifest.json').read_text())
if manifest['version'] != json.loads((root / 'package.json').read_text())['version']:
    sys.exit('package.json and manifest versions differ')

tag = sys.argv[1] if len(sys.argv) > 1 else 'v' + manifest['version']
if not re.fullmatch(r'v(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}', tag):
    sys.exit('Expected a release tag like v1.16.9')
version = tag[1:]
parts = list(map(int, version.split('.')))
if not any(parts) or max(parts) > 65535:
    sys.exit('Invalid Chrome version')
manifest['version'] = version
manifest.pop('key')
if 'externally_connectable' in manifest:
    sys.exit('Unexpected external messaging configuration')

out = root / f'authenticator-store-{version}.zip'
with ZipFile(out, 'w', compression=ZIP_DEFLATED) as archive:
    for path in sorted(dist.rglob('*')):
        if path.is_symlink():
            sys.exit('Symlinks are not permitted')
        if not path.is_file():
            continue
        name = path.relative_to(dist).as_posix()
        if name != 'LICENSE' and path.suffix not in {'.js', '.css', '.html', '.png', '.json'}:
            sys.exit(f'Unexpected file: {name}')
        data = path.read_bytes()
        if b'PRIVATE KEY-----' in data:
            sys.exit('Private material in package')
        if name == 'manifest.json':
            data = json.dumps(manifest, indent=2).encode()
        archive.writestr(name, data)
with ZipFile(out) as archive:
    if archive.testzip() or not {'manifest.json', 'LICENSE', 'popup.html'} <= set(archive.namelist()):
        sys.exit('Invalid store archive')
print(out.name)
