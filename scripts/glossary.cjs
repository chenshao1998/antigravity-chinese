'use strict';
const fs = require('node:fs'), path = require('node:path');
const { dir,file,valid,readGlossary } = require('../assets/engine/src/glossary');
const { dictionary } = require('../assets/engine/src/dictionary');
process.umask(0o077);
const queue = path.join(dir,'pending.json');
const last = path.join(dir,'previous.json');
function write(f,obj) {
  const temp = f + '.' + process.pid;
  fs.writeFileSync(temp, JSON.stringify(obj,null,2)+'\n',{flag:'wx'});
  fs.renameSync(temp,f);
}
function run(){
  const [cmd='list',en,zh,...extra] = process.argv.slice(2);
  const old = readGlossary(true);
  const pending=fs.existsSync(queue)?JSON.parse(fs.readFileSync(queue,'utf8')):[];
  if(!Array.isArray(pending)||pending.length>2000) throw Error('待翻译文件格式错误');
  for(const term of pending) valid({[term]:'校验'});
  if(cmd==='list') return console.log({translations:old,pending});
  if(extra.length||!['add','pending','review','remove','undo'].includes(cmd)) throw Error('支持 list、pending、add、review、remove、undo');
  if(cmd!=='undo'){
    if(typeof en!=='string'||!en)throw Error('缺少英文界面名称');
    valid({[en]:'校验'});
  }
  fs.mkdirSync(dir,{recursive:true});
  if(cmd==='pending'){
    if(Object.hasOwn(dictionary,en)||Object.hasOwn(old,en))return console.log('已收录');
    if(pending.length>=2000)throw Error('请先处理待翻译词条');
    write(queue,[...new Set([...pending,en])]);return console.log('已加入待翻译列表');
  }
  let next={...old};
  if(cmd==='undo') next=valid(JSON.parse(fs.readFileSync(last,'utf8')));
  else if(cmd==='remove') delete next[en];
  else {
    if(cmd==='review'&&!pending.includes(en))throw Error('词条未在待翻译列表');
    if(Object.hasOwn(dictionary,en))throw Error('内置词条不可覆盖');
    valid({[en]:zh}); next[en]=zh;
  }
  valid(next);
  write(last,old); write(file,next);
  if(en) write(queue,pending.filter(x=>x!==en));
  console.log('个人词典已更新，退出后从中文启动器重新打开生效。');
}
try{run()}catch(e){console.error(e.message);process.exitCode=1}
