'use strict';

const labels = {
  'Rename': '重命名',
  'Pin This Conversation': '置顶此对话',
  'Unpin This Conversation': '取消置顶此对话',
  'Pin Entire Project': '置顶整个项目',
  'Unpin Project': '取消置顶项目',
  'Pin Entire Workspace': '置顶整个工作区',
  'Unpin Workspace': '取消置顶工作区',
  'Pin': '置顶',
  'Unpin': '取消置顶',
  'Mark Unread': '标记为未读',
  'Mark Read': '标记为已读',
  'Copy': '复制',
  'Copy Link': '复制链接',
  'Conversation Link': '对话链接',
  'Conversation Name': '对话名称',
  'Conversation ID': '对话 ID',
  'Worktree Name': '工作树名称',
  'Workspace Name': '工作区名称',
  'Project Name': '项目名称',
  'Fork': '派生对话',
  'Fork in Current Folder': '在当前文件夹中派生对话',
  'Fork in New Git Worktree': '在新 Git 工作树中派生对话',
  'Split': '分屏',
  'Split Right': '向右分屏',
  'Split Down': '向下分屏',
  'Replace with New': '替换为新对话',
  'Remove from Split': '移出分屏',
  'Stop': '停止',
  'Archive': '归档',
  'Delete': '删除',
  'Restore': '恢复',
  'Delete Permanently': '永久删除',
  'Share': '分享',
  'Open in New Tab': '在新标签页中打开',
  'Return to Inbox': '移回收件箱',
  'Resolve': '标记为已处理',
  'Snooze': '稍后提醒',
  'Wake now': '立即提醒',
  'In 1 hour': '1 小时后',
  'In 3 hours': '3 小时后',
  'Tomorrow': '明天',
  'Next week': '下周',
  'New Group': '新建分组',
  'Remove from Group': '移出分组',
  'Move to Group': '移至分组',
  'New Workspace...': '新建工作区…',
  'New Project...': '新建项目…',
  'Remove from Workspace': '移出工作区',
  'Remove from Project': '移出项目',
  'Move to Workspace': '移至工作区',
  'Move to Project': '移至项目',
  'Telemetry': '遥测',
  'Fork conversation in this folder': '在此文件夹中派生对话',
  'Fork in Current Workspace': '在当前工作区中派生对话',
  'Fork in Shared Workspace': '在共享工作区中派生对话',
  'Fork in New Workspace': '在新工作区中派生对话',
  'View Debug': '查看调试信息',
};

// Antigravity 2.41.3 and 2.42.0 build the native menu during React capture. Read only
// this row's menu ref after capture and before the original bubble handler.
// No calling app callbacks, replacing browser APIs, or touching the IPC bridge.
function installMenu(origin, entries) {
  'use strict';
  if (window !== window.top || location.origin !== origin ||
      typeof window.electronNative?.minimize !== 'function' ||
      typeof window.extensions?.sendAuthorities !== 'function' ||
      typeof window.electronNative?.showContextMenu !== 'function') return;
  const marker = Symbol.for('chenshao.antigravity.conversation-menu');
  if (window[marker]) return;

  function translate(items) {
    if (!Array.isArray(items) || !items.some(item => item?.testId === 'conversation-delete-menu-item')) return;
    function change(item) {
      if (typeof item?.label === 'string' && Object.hasOwn(entries, item.label) &&
          Object.getOwnPropertyDescriptor(item, 'label')?.writable) {
        item.label = entries[item.label];
      }
    }
    for (const item of items) {
      change(item);
      if (!Array.isArray(item?.items)) continue;
      for (const sub of item.items) {
        // Project and group names are arbitrary, even when equal to a command.
        if (['copy', 'fork', 'split', 'inbox-snooze'].includes(item.id) ||
            /^conversation-(projects|groups)-(new|remove)$/.test(sub?.testId)) change(sub);
      }
    }
  }

  // Preserve the built-in Stop action whenever supplied. For the standard
  // idle menu only, show a disabled status in its place. Never synthesize a
  // callback or change the cached array used by other React components.
  function showIdleStatus({ itemsRef, callbacks }) {
    const items = itemsRef.current;
    if (!Array.isArray(items) || !callbacks || !Object.hasOwn(callbacks, 'onStopClick') ||
        callbacks.onStopClick !== undefined || callbacks.isArchived || callbacks.inboxMode) return;
    const ids = items.filter(i => i?.type !== 'separator').map(i => i?.id);
    if (ids.join('|') !== 'rename|pin|pin-workspace|mark-read|copy|fork|split|archive|delete') return;
    const index = items.findIndex(i => i?.testId === 'conversation-archive-menu-item');
    if (index < 0 || !items.some(i => i?.testId === 'conversation-delete-menu-item')) return;
    const display = items.slice();
    display.splice(index, 0, {
      id: 'chenshao-idle-stop', label: '停止（未运行）', disabled: true,
    });
    itemsRef.current = display;
    // The native menu is constructed synchronously during event bubbling.
    // A new render may have installed a live Stop in the meantime.
    setTimeout(() => {
      if (itemsRef.current === display) itemsRef.current = items;
    }, 0);
  }

  function localizeRow(row) {
    const key = Object.keys(row).find(k => k.startsWith('__reactFiber$'));
    if (!key) return;
    const id = row.getAttribute('data-cascade-id');
    if (!id) return;
    // The mounted menu provider is a sibling of the context menu trigger.
    // Either fiber can be current after the synchronous React update.
    for (const start of [row[key], row[key]?.alternate]) {
      let node = start;
      for (let level = 0; node && level < 8; level++, node = node.return) {
        const props = node.child?.memoizedProps?.children?.props;
        if (props?.itemsRef && props.cascadeId === id) {
          translate(props.itemsRef.current);
          showIdleStatus(props);
          return;
        }
      }
    }
  }

  window.addEventListener('contextmenu', event => {
    const row = event.target?.closest?.('[data-testid^="conversation-row-"][data-cascade-id]');
    if (!row) return;
    const handler = () => {
      try { localizeRow(row); } catch (_) { /* Unknown build: keep the original menu. */ }
    };
    row.addEventListener('contextmenu', handler, { capture: true, once: true, passive: true });
    setTimeout(() => row.removeEventListener('contextmenu', handler, true));
  }, { capture: true, passive: true });
  window[marker] = true;
}

function menuSource(origin) {
  return '(' + installMenu.toString() + ')(' + JSON.stringify(origin) + ',' + JSON.stringify(labels) + ')';
}

module.exports = { menuSource, labels };
