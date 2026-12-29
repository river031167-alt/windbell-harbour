from pathlib import Path
root=Path(__file__).resolve().parent
def read(path):
    return (root/path).read_text(encoding='utf8')
engine=read('src/three.min.js')
license_text=read('THREE-LICENSE.txt')
html=read('src/frame.html')
js='\n'.join(read('src/'+file+'.js') for file in ('voyage','light','snowbells','forest','winter','moorings','skyflowers','powder','sight','harbour','common','pilgrim','echo','craft','hearth','velvet','gaze','roam','meteor','reunion','drape','wake','alpine','crossing'))
assert '</script' not in js.lower()
html=html.replace('/*THREE*/','/*'+license_text+'*/!'+engine[engine.index('/**'):]).replace('/*GAME*/',js)
(root/'Sea-of-Memories.html').write_bytes(html.encode('utf8'))

# The web title screen wraps the same engine and game scripts.
import re
from shutil import copyfile

dist = root / 'dist'
dist.mkdir(exist_ok=True)
heading = read('web/head.html') + '<style>' + read('web/intro.css') + '</style>\n'
intro = read('web/intro.html') + '<script>' + read('web/intro.js') + '</script>\n'
page = re.sub('<title>.*?</title>', '', html)
page = page.replace('</head>', heading + '</head>', 1)
page = page.replace('<body class="intro">', '<body class="intro">' + intro, 1)
(dist / 'index.html').write_bytes(page.encode('utf8'))
for name in ('wide.jpg','square.jpg','tall.jpg'):
    copyfile(root / 'web' / name, dist / name)
print('Built the offline game and web edition.')
