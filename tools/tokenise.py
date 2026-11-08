import re, sys
tokens = open(sys.argv[1]).read()
names = set(re.findall(r'--tacto-([a-z0-9-]+)\s*:', tokens))
css = sys.stdin.read()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = re.sub(r'--([a-z][a-z0-9-]*)', lambda m: '--tacto-' + m.group(1) if m.group(1) in names else m.group(0), css)
css = re.sub(r'[ \t]+\n', '\n', css)
sys.stdout.write(css)
