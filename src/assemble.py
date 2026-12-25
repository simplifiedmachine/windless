import re,json,hashlib,os
src='/home/claude/stillwater-app/src/';A='/home/claude/stillwater-app/assets/'
app=open(src+'app.js').read()
v=open(src+'old_voice.js').read().replace('const say=t=>','const sayPhone=t=>').replace(',hush=()=>',',hushPhone=()=>')
assert 'sayPhone' in v and 'hushPhone' in v
br=open(src+'old_bridge.js').read()
br='\n'.join(l for l in br.split('\n') if not l.startswith('function pushDays'))
br=br.replace('paintRem();{const r=remState();if(r&&r.on)pushDays()}','paintRem();')
for k,f in [('VOICE',v),('SCENE',open(src+'old_scene.js').read()),('AUDIO',open(src+'old_audio.js').read()),('BREATHE',open(src+'old_breathe.js').read()),('BRIDGE',br)]:
    assert app.count('/*@@%s@@*/'%k)==1,k
    app=app.replace('/*@@%s@@*/'%k,f)
shell=open(src+'shell.html').read()
html=shell.replace('/*@@APP@@*/',app)
open(A+'index.html','w').write(html)
# voice manifest from existing files
lines=json.load(open('/home/claude/tts/lines.json'))
man={t:hashlib.sha1(t.encode()).hexdigest()[:12] for t in lines}
man={t:h for t,h in man.items() if os.path.exists(A+'voice/'+h+'.mp3')}
open(A+'vman.js','w').write('window.VMAN='+json.dumps(man)+';')
print('voice clips',len(man),'of',len(lines))
open('/tmp/b.js','w').write(re.findall(r'<script>\n\{([\s\S]*?)\n\}\n</script>',html)[0])
