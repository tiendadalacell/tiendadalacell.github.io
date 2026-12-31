# Prueba de las APK en un Android real de prueba (no va dentro de las apps)
import subprocess,http.server,threading,json,re,time,hashlib,os,sys
L={'c':[]};LAT=[];mal=0
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):b=json.dumps(L).encode();s.send_response(200 if L is not None else 500);s.end_headers();s.wfile.write(b)
    def do_POST(s):LAT.append(json.loads(s.rfile.read(int(s.headers['Content-Length'])))['p']);s.send_response(200);s.end_headers()
srv=http.server.ThreadingHTTPServer(('0.0.0.0',8099),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
def sh(c,t=60):return subprocess.run(c,shell=True,capture_output=True,text=True,timeout=t).stdout
os.makedirs('fotos-prueba',exist_ok=True)
def foto(n):open(f'fotos-prueba/{n}.png','wb').write(subprocess.run('adb exec-out screencap -p',shell=True,capture_output=True).stdout)
def ui():
    for _ in range(4):
        sh('adb shell uiautomator dump /sdcard/u.xml');x=sh('adb shell cat /sdcard/u.xml')
        if '<node' in x:return x
        time.sleep(2)
    return ''
def ok(n,v):
    global mal;print('BIEN' if v else 'MAL ',n,flush=True);mal+=0 if v else 1
def toca(t):
    m=re.search(r'text="'+re.escape(t)+r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',ui());
    if m:a=list(map(int,m.groups()));sh(f'adb shell input tap {(a[0]+a[2])//2} {(a[1]+a[3])//2}')
    return bool(m)
def abrir(p):sh(f'adb shell am start -W -n {p}/com.dalacell.app.Principal')
h=lambda c:hashlib.sha256(('dalacell-permiso:'+c.replace('-','')).encode()).hexdigest()
cods={}
for f in ('equipo','tienda','proveedores','pedidos','clientes'):
    p='com.dalacell.'+f;print('==',f);L['c']=[]
    print(sh(f'adb install -r android/app/build/outputs/apk/{f}/debug/app-{f}-debug.apk',180).strip()[-60:])
    abrir(p);time.sleep(14);x=ui()
    if f=='clientes':ok('clientes abre sin pedir permiso','Escanee para entrar' not in x and 'Abriendo…' not in x);foto('clientes');continue
    m=re.search(r'\b([0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{2})\b',x);ok('sale el QR y no abre',bool(m) and 'Escanee para entrar' in x);foto(f+'-1')
    if f=='equipo':sh('adb shell input swipe 160 500 160 200 300');time.sleep(1);foto('equipo-abajo');sh('adb shell input swipe 160 200 160 500 300')
    if not m:print(x[:1500]);continue
    c=m[1];cods[f]=c;print(c);ok('están los botones',all(b in x for b in('WhatsApp','correo','Soy el dueño')));ok('avisa al dueño',any(l['disp']=='compu-'+c.replace('-','') and l['app']=='permiso:'+p for l in LAT));print(LAT[-1:] )
    L['c']=[{'h':h(c)}];time.sleep(20);x=ui();ok('al autorizar abre sola','Escanee para entrar' not in x);foto(f+'-2')
    sh('adb shell am force-stop '+p);srv_l=L['c'];sh('adb shell svc wifi disable; adb shell svc data disable');time.sleep(3);abrir(p);time.sleep(6);x=ui();ok('sin internet abre porque ya tenía','Escanee para entrar' not in x and 'No hay internet' not in x or 'Escanee para entrar' not in x)
    sh('adb shell svc wifi enable; adb shell svc data enable');time.sleep(8);sh('adb shell am force-stop '+p);L['c']=[];sh('adb logcat -c');r=sh(f'adb shell am start -W -n {p}/com.dalacell.app.Principal');time.sleep(11);x=ui();ok('al quitarlo se cierra','se le quitó el permiso' in x)
    if 'se le quitó el permiso' not in x:print('DIAG',r);print(sh('adb logcat -d -v brief ActivityTaskManager:I ActivityManager:I AndroidRuntime:E *:S')[-2500:])
    foto(f+'-3')
    if f in('tienda','equipo'):
        for k in range(3):
            L['c']=[{'h':h(c)}];sh('adb shell am force-stop '+p);abrir(p);time.sleep(10);a='Escanee para entrar' not in ui();L['c']=[];sh('adb shell am force-stop '+p);r=sh(f'adb shell am start -W -n {p}/com.dalacell.app.Principal');time.sleep(10);x=ui();b='se le quitó el permiso' in x;ok(f'vuelta {k+1} dar y quitar',a and b);
            if not b:print(a,r[-300:],re.findall('package="([^"]+)',x)[:1]);foto(f'{f}-v{k}')
    sh('adb shell am force-stop '+p)
ok('cada app tiene su propio código',len(set(cods.values()))==4)
print(sh('adb logcat -d -b crash')[-1500:]);print('TODO BIEN' if not mal else f'FALLARON {mal}');sys.exit(1 if mal else 0)
