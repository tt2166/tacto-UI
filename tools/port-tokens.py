import re, sys
src = open(sys.argv[1]).read()
start = src.index(':root{\n  color-scheme: light;')
end = src.index(':root[data-size="large"]{--s:1}') + len(':root[data-size="large"]{--s:1}')
block = src[start:end]
block = re.sub(r'/\*.*?\*/', '', block, flags=re.S)
names = sorted(set(re.findall(r'--([a-z0-9-]+)\s*:', block)), key=len, reverse=True)
def ren(m):
    n = m.group(1)
    return '--tacto-' + n if n in names else m.group(0)
block = re.sub(r'--([a-z][a-z0-9-]*)', ren, block)
block = block.replace('@media (prefers-color-scheme:dark){ :root:not([data-theme="light"]){', '@media (prefers-color-scheme:dark){ :root:not([data-tacto-theme="light"]){')
block = block.replace(':root[data-theme="dark"]{', '[data-tacto-theme="dark"]{')
for a in ('orange', 'purple', 'green', 'blue'):
    block = block.replace(f':root[data-accent="{a}"]', f'[data-tacto-accent="{a}"]')
block = block.replace(':root[data-size="compact"]', '[data-tacto-size="compact"]').replace(':root[data-size="ios"]', '[data-tacto-size="ios"]').replace(':root[data-size="large"]', '[data-tacto-size="large"]')
block = block.replace('"Inter","Helvetica Neue"', '"Geist","Helvetica Neue"')
block = re.sub(r'[ \t]+\n', '\n', block)
block = re.sub(r'\n{3,}', '\n\n', block)
block += '\n:root{--tacto-track-h:calc(4px / var(--tacto-s))}\n[data-tacto-theme="light"]{color-scheme:light}\n'
open(sys.argv[2], 'w').write(block.strip() + '\n')
print(len(names), 'tokens')
