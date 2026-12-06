import 'reflect-metadata';
async function main(){if(process.env.POC_MODE!=='true')throw new Error('Refusing to start POC worker unless POC_MODE=true');process.stdout.write('FYNX POC worker safety guard active; queue adapter not yet started.\\n');}
void main();
