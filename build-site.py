"""Reconstruct the exact static website, then verify every published byte."""
from pathlib import Path
import hashlib,json,shutil,zipfile

root=Path(__file__).resolve().parent
output=root/'_site'
output.mkdir(exist_ok=True)
manifest=json.loads((root/'site-manifest.json').read_text(encoding='utf-8'))
for name in ['index.html','styles.css','editorial.css','typography.css','editorial.js','motion.css','motion.js','motion-template.js']:
    shutil.copy2(root/name,output/name)
for archive in sorted(root.glob('assets-part-*.zip')):
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None, f'Corrupt archive: {archive.name}'
        for item in z.infolist():
            target=(output/item.filename).resolve()
            assert target.is_relative_to(output.resolve()), 'Unsafe archive path'
        z.extractall(output)
for name,digest in manifest.items():
    file=output/name
    assert file.is_file(), f'Missing website resource: {name}'
    assert hashlib.sha256(file.read_bytes()).hexdigest()==digest, f'Changed website resource: {name}'
(output/'.nojekyll').touch()
print(f'PASS: all {len(manifest)} website files match the verified original byte for byte.')
