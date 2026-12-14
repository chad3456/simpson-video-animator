# Writes a scene file for the Lantern of Hollowmere set: python3 tools/lantern_scene.py id seed "Title" "comment" < body.js
import sys, os
sid, seed, title, comment = sys.argv[1:5]
flow = sys.argv[5] if len(sys.argv) > 5 else "(x, y, n) => 0.2 + n(x * 0.0018, y * 0.0018) * 1.6"
body = sys.stdin.read().rstrip()
body = '\n'.join(('      ' + l if l.strip() else '') for l in body.split('\n'))
cm = '\n'.join('// ' + l for l in comment.split('\n'))
out = f"""{cm}
(function () {{
  RP.lantern = RP.lantern || {{}};
  RP.lantern['{sid}'] = {{
    title: {title!r}, W: 1200, H: 1800, seed: {seed}, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: {flow}, turbulence: 0.6,
    draw(K) {{
      const {{ W, H, C }} = K;
{body}
    }},
  }};
}})();
"""
open(os.path.join(os.path.dirname(__file__), '..', 'src', 'lantern', sid + '.js'), 'w').write(out)
