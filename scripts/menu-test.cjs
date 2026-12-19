'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const path = require('node:path');
const engine = process.argv[2] === '--installed'
  ? path.join(require('node:os').homedir(), 'Applications/Antigravity 中文版.app/Contents/Resources/src')
  : path.resolve(__dirname, '../assets/engine/src');
const { menuSource, labels } = require(path.join(engine, 'conversation-menu'));
const origin = 'http://127.0.0.1:54321';
const source = menuSource(origin);
const names = ['Rename','Pin This Conversation','Pin Entire Project','Mark Unread','Copy','Fork','Split','Stop','Archive','Delete'];
const expected = ['重命名','置顶此对话','置顶整个项目','标记为未读','复制','派生对话','分屏','停止','归档','删除'];
function fixture() {
  const listeners = [];
  const window = {
    electronNative: Object.freeze({ minimize() {}, showContextMenu() {} }),
    extensions: { sendAuthorities() {} },
    addEventListener(type, fn) { assert.equal(type, 'contextmenu'); listeners.push(fn); },
  };
  window.top = window;
  const env = { window, location: { origin }, setTimeout };
  const run = () => vm.runInNewContext(source, env);
  const dispatch = (items, cascadeId = 'demo', callbacks) => {
    let handler;
    const props = { cascadeId, callbacks, itemsRef: { current: [] } };
    const row = {
      getAttribute: () => 'demo',
      addEventListener: (_, fn) => { handler = fn; },
      removeEventListener: () => {},
      __reactFiber$test: { alternate: { return: { child: { memoizedProps: { children: { props } } } } } },
    };
    for (const fn of listeners) fn({ target: { closest: () => row } });
    props.itemsRef.current = items;
    handler?.();
    return props.itemsRef;
  };
  return { window, env, listeners, run, dispatch };
}
const ctx = fixture();
ctx.run();
ctx.run();
assert.equal(ctx.listeners.length, 1);
const action = () => { throw Error('should never be invoked'); };
const items = names.map(label => ({ label, id: label.toLowerCase(), onClick: action }));
items[1].accelerator = '⌥⌘P';
items[4].items = [{ label: 'Conversation ID' }];
items[5].items = [{ label: 'Fork conversation in this folder', disabled: true }];
items[6].items = [{ label: 'Split Right' },{ label: 'Split Down' }];
items[9].testId = 'conversation-delete-menu-item';
const extra = { id: 'move-to-project', label: 'Move to Project', items: [
  { label: 'Delete', type: 'checkbox' }, { label: 'New Project...', testId: 'conversation-projects-new' },
]};
ctx.dispatch(items, 'different');
assert.deepEqual(items.map(item=>item.label), names);
const structure = () => JSON.stringify(items, (k, v) => k === 'label' ? undefined : v);
const original = structure();
ctx.dispatch([...items, extra, {type:'separator'}]);
ctx.dispatch(items);
assert.deepEqual(items.map(item=>item.label), expected);
assert.equal(items[4].items[0].label, '对话 ID');
assert.equal(items[5].items[0].label, '在此文件夹中派生对话');
assert.deepEqual(items[6].items.map(i=>i.label), ['向右分屏','向下分屏']);
assert.deepEqual(extra.items.map(i=>i.label), ['Delete', '新建项目…']);
assert.equal(structure(), original);
assert.ok(items.every(item=>item.onClick===action));
const unrelated = [{ label: 'Delete' }];
ctx.dispatch(unrelated);
assert.equal(unrelated[0].label, 'Delete');
for (const alter of [
  x => { x.window.top = {}; },
  x => { x.env.location.origin = 'http://127.0.0.1:12345'; },
  x => { delete x.window.extensions; },
]) {
  const x = fixture();
  alter(x);
  x.run();
  assert.equal(x.listeners.length, 0);
}
const all = Object.keys(labels).map(label=>({label}));
ctx.dispatch([...all,items[9]]);
assert.ok(all.every(item=>/[一-龥]/.test(item.label)));
const ids = ['rename','pin','pin-workspace','mark-read','copy','fork','split','stop','archive','delete'];
function makeMenu(running) {
  const commands = names.map((label,i) => ({
    id: ids[i], label, testId: 'conversation-' + ids[i] + '-menu-item', onClick: action,
  })).filter(item=>running || item.id !== 'stop');
  commands.splice(7,0,{type:'separator'});
  commands.splice(4,0,{type:'separator'});
  return commands;
}
const commands = menu => menu.filter(i=>i.type!=='separator');
const idle = makeMenu(false);
const idleCallbacks = { onStopClick: undefined };
const ref = ctx.dispatch(idle,'demo',idleCallbacks);
const shown = commands(ref.current);
assert.equal(commands(idle).length,9);
assert.deepEqual(shown.map(i=>i.label),expected.map(s=>s==='停止'?'停止（未运行）':s));
assert.equal(shown[7].disabled,true);
assert.equal(shown[7].onClick,undefined);
assert.equal(shown[7].click,undefined);
assert.deepEqual(shown.filter((_,i)=>i!==7),commands(idle));
const live = makeMenu(true);
const next = ctx.dispatch(live,'demo',{onStopClick:action});
assert.equal(next.current,live);
assert.deepEqual(commands(live).map(i=>i.label),expected);
assert.equal(commands(live)[7].onClick,action);
assert.ok(!commands(live)[7].disabled);
const incoming = ctx.dispatch(idle,'demo',idleCallbacks);
incoming.current = live;
setImmediate(()=>setTimeout(()=>{
  assert.equal(ref.current,idle);
  assert.equal(incoming.current,live);
  console.log('PASS 空闲时灰显、运行时保留原停止操作，更新状态不会被覆盖');
},5));
for(const flags of [{isArchived:true},{inboxMode:true},{onStopClick:action},{}]) {
  assert.equal(ctx.dispatch(idle,'demo',flags).current,idle);
}
const compact = idle.filter(i=>i.id!=='pin-workspace');
assert.equal(ctx.dispatch(compact,'demo',idleCallbacks).current,compact);
console.log('PASS 截图 10 项和三个子菜单，共 ' + all.length + ' 条固定标签，快捷键、操作、项目名、对话和窗口隔离');
