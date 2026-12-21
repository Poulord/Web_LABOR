// Gestión de cuentas de administración desde la terminal del servidor.
//   npm run admin:crear            crea una cuenta (pide correo, nombre y contraseña)
//   npm run admin:listar           muestra las cuentas
//   npm run admin:borrar -- correo borra una cuenta
//   npm run admin:clave  -- correo cambia la contraseña de una cuenta
// La contraseña se escribe sin que se vea en pantalla y nunca se guarda en claro.
import { createInterface } from 'node:readline';
import { createAdmin, listAdmins, deleteAdminByEmail, setPasswordByEmail, passwordProblem, MIN_PASS } from './db.mjs';

// Sin terminal interactiva (p. ej. un script de despliegue), las respuestas se leen línea a línea de la entrada.
let piped = null;
async function nextPipedLine() {
  if (!piped) { piped = []; const rl = createInterface({ input: process.stdin }); for await (const l of rl) piped.push(l); }
  return (piped.shift() ?? '').trim();
}
const ask = (q) => process.stdin.isTTY
  ? new Promise((res) => { const rl = createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, (a) => { rl.close(); res(a.trim()); }); })
  : nextPipedLine();

// Lee una contraseña sin mostrarla.
function askHidden(q) {
  return new Promise((res) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) { ask(q).then(res); return; }
    process.stdout.write(q);
    let pass = '';
    stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') { stdin.setRawMode(false); stdin.pause(); stdin.off('data', onData); process.stdout.write('\n'); res(pass); }
      else if (ch === '\u0003') { process.stdout.write('\n'); process.exit(1); }
      else if (ch === '\u0008' || ch === '\u007f') pass = pass.slice(0, -1);
      else pass += ch;
    };
    stdin.on('data', onData);
  });
}
async function newPassword() {
  for (;;) {
    const p = await askHidden(`Contraseña (mínimo ${MIN_PASS} caracteres, letras y números): `);
    const problem = passwordProblem(p); if (problem) { console.log(problem); continue; }
    if (p !== await askHidden('Repite la contraseña: ')) { console.log('No coinciden. Prueba otra vez.'); continue; }
    return p;
  }
}

const [cmd, arg] = process.argv.slice(2);
try {
  if (cmd === 'crear') {
    const email = arg || await ask('Correo de la cuenta: ');
    const name = await ask('Nombre que se mostrará (p. ej. «Marketing»): ');
    const a = createAdmin({ email, name, password: await newPassword() });
    console.log(`Cuenta creada: ${a.email}. Ya puede entrar en /admin/.`);
  } else if (cmd === 'listar') {
    const list = listAdmins();
    if (!list.length) console.log('No hay cuentas. Crea la primera con: npm run admin:crear');
    for (const a of list) console.log(`${a.email}  ·  ${a.name}  ·  último acceso: ${a.lastLogin ? new Date(a.lastLogin).toLocaleString('es-ES') : 'nunca'}`);
  } else if (cmd === 'borrar') {
    const email = arg || await ask('Correo de la cuenta que quieres borrar: ');
    if ((await ask(`¿Seguro que quieres borrar ${email}? Escribe «sí»: `)).toLowerCase() !== 'sí') { console.log('Cancelado.'); process.exit(0); }
    deleteAdminByEmail(email); console.log('Cuenta borrada.');
  } else if (cmd === 'clave') {
    const email = arg || await ask('Correo de la cuenta: ');
    setPasswordByEmail(email, await newPassword()); console.log('Contraseña cambiada. Las sesiones abiertas de esa cuenta se han cerrado.');
  } else {
    console.log('Uso: node server/cli.mjs crear | listar | borrar <correo> | clave <correo>');
  }
} catch (e) { console.error('Error: ' + e.message); process.exit(1); }
