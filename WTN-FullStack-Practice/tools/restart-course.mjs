import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
process.loadEnvFile('.env');
const child=spawn('java',['-Xmx384m','-Deureka.instance.ip-address=127.0.0.1','-jar',
 'backend/course-service/target/course-service-1.0.0-exec.jar','--server.address=127.0.0.1'],
 {stdio:'inherit',env:{...process.env,SPRING_DATASOURCE_URL:'jdbc:mysql://127.0.0.1:3306/coursedb?allowPublicKeyRetrieval=true&useSSL=false',
 SPRING_DATASOURCE_USERNAME:'campus',SPRING_DATASOURCE_PASSWORD:process.env.MYSQL_PASSWORD,SPRING_JPA_HIBERNATE_DDL_AUTO:'validate'}});
child.on('exit',code=>process.exitCode=code??0);
process.on('SIGINT',()=>child.kill('SIGTERM'));
