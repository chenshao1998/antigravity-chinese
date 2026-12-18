// Run in a network-denied process, with jsdom 26 installed separately for testing only.
const assert = require('node:assert/strict');
const net = require('node:net');
const {JSDOM,VirtualConsole}=require('jsdom');
const {DOM_TRANSLATOR_INJECTION:source}=require(process.argv[2]==='--installed' ? require('node:path').join(require('node:os').homedir(),'Applications','Antigravity 中文版.app','Contents','Resources','src','build-injection.js') : '../assets/engine/src/build-injection');
const wait=()=>new Promise(r=>setTimeout(r,100));
async function test(){
  await new Promise((ok,fail)=>{
    const probe=net.connect(443,'192.0.2.1');
    probe.setTimeout(1500,()=>probe.destroy(Error('无法证明网络已隔离')));
    probe.on('connect',()=>{probe.destroy();fail(Error('未隔离'))});
    probe.on('error',e=>['EPERM','EACCES'].includes(e.code)?ok():fail(e));
  });
  console.log('PASS 测试进程已禁止网络连接');
  const errors=[];
  const vc=new VirtualConsole();
  vc.on('jsdomError',err=>errors.push(err.message));
  const dom=new JSDOM('<!DOCTYPE html><body><button>Settings</button><textarea>Settings</textarea><pre><code>New Conversation</code></pre><input value="Settings"><div contenteditable="true">General</div></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://127.0.0.1:54321/',virtualConsole:vc});
  const w=dom.window, d=w.document;
  try {
    w.eval(source); await wait();
    assert.equal(d.querySelector('button').textContent,'设置');
    const group=d.createElement('section');
    group.innerHTML='<button>New Conversation</button><button>General</button><button>Model</button>';
    d.body.append(group); await wait();
    assert.deepEqual([...group.children].map(x=>x.textContent),['新建对话','通用','模型']);
    group.firstChild.firstChild.nodeValue='Appearance'; await wait();
    assert.equal(group.firstChild.textContent,'外观');
    console.log('PASS 首屏、动态菜单、弹出按钮和原位文本变化');
    assert.equal(d.querySelector('textarea').value,'Settings');
    assert.equal(d.querySelector('code').textContent,'New Conversation');
    assert.equal(d.querySelector('input').value,'Settings');
    assert.equal(d.querySelector('[contenteditable]').textContent,'General');
    assert.deepEqual(errors,[]);
    console.log('PASS 输入区、代码和可编辑文本保留原文');
  } finally { w.close(); }
}
test().catch(e=>{console.error(e);process.exitCode=1});
