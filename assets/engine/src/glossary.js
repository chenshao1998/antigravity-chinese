'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const dir = path.join(os.homedir(),'Library','Application Support','Chenshao Antigravity');
const file = path.join(dir,'glossary.json');
function valid(map) {
  if (!map || Object.getPrototypeOf(map) !== Object.prototype || Object.keys(map).length > 2000)
    throw Error('需要最多 2000 项的 JSON 词典');
  for (const [key,value] of Object.entries(map)) {
    if (!/^[A-Za-z][A-Za-z ()&'….-]{1,79}$/.test(key) || key in Object.prototype ||
        typeof value !== 'string' || !/^[\p{Script=Han}a-zA-Z0-9 ，。！？、（）()&…·-]{1,90}$/u.test(value) || !/\p{Script=Han}/u.test(value))
      throw Error('仅接受固定的英文菜单、按钮名称和简体中文译文');
  }
  return map;
}
function readGlossary(strict=false) {
  try {
    if (!fs.existsSync(file)) return {};
    const st = fs.lstatSync(file);
    if (!st.isFile() || st.size > 1000000) throw Error('词典文件异常');
    return valid(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch(err) {
    if (strict) throw err;
    return {};
  }
}
module.exports = {dir,file,readGlossary,valid};
