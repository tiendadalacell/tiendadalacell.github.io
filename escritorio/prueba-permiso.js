// Prueba: deja un permiso guardado, como si ya se hubiera escrito la clave (no va dentro del programa)
const { app, safeStorage } = require('electron'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), P = require('./permiso');
app.setName('DALACELL STORE'); const d = path.join(process.env.APPDATA, 'DALACELL STORE'); fs.mkdirSync(d, { recursive: true }); app.setPath('userData', d);
app.whenReady().then(() => {
  const g = /MachineGuid\s+REG_SZ\s+(\S+)/i.exec(execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid', '/reg:64']).toString())[1];
  fs.writeFileSync(path.join(d, 'permiso.dat'), safeStorage.encryptString(JSON.stringify({ h: P.huella(P.codigo(g)), t: Date.now() }))); console.log('permiso guardado'); setTimeout(() => app.quit(), 1500);
});
