// ==UserScript==
// @name         mWP Personal Moderation Alert
// @namespace    https://github.com/Reecethegeese/Whirlpool-Mobile
// @version      1.0.0
// @description  A private, local alert when one of your visible posts is removed or hidden with a moderation notice.
// @match        https://forums.whirlpool.net.au/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  if (window.__mwpPersonalModerationAlert) return;
  window.__mwpPersonalModerationAlert = true;

  const IDENTITY_KEY = 'wpmPublic_v1:identity';
  let identity;
  try {
    const saved = JSON.parse(localStorage.getItem(IDENTITY_KEY) || 'null');
    if (saved && /^\d+$/.test(String(saved.id || ''))) {
      identity = { id: String(saved.id), name: String(saved.name || '') };
    }
  } catch (_) {}
  if (!identity) return;

  const MODERATION_TEXT = /\b(?:this )?(?:post|reply|comment|message) (?:has been |was )?(?:removed|deleted|hidden)\b|\b(?:removed|deleted|hidden) by (?:a )?moderator\b|\bmoderation action\b|\bpost moderated\b/i;
  const alerted = new Set();

  function isOwnPost(node) {
    if (!(node instanceof Element)) return false;
    const posts = [];
    if (node.matches('.reply')) posts.push(node);
    posts.push(...node.querySelectorAll('.reply'));
    return posts.some(post => {
      const links = post.querySelectorAll('.replyuser a[href], .replyuser-inner a[href], a[href*="/user/"]');
      return [...links].some(link => {
        try {
          return new URL(link.href, location.href).pathname.match(/^\/user\/(\d+)\/?$/)?.[1] === identity.id;
        } catch (_) { return false; }
      });
    });
  }

  function moderationNotice(node) {
    if (!(node instanceof Element)) return false;
    const text = (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim();
    return text.length > 0 && text.length < 2500 && MODERATION_TEXT.test(text);
  }

  function showAlert() {
    if (document.hidden || document.getElementById('mwp-personal-moderation-alert')) return;
    const overlay = document.createElement('div');
    overlay.id = 'mwp-personal-moderation-alert';
    overlay.setAttribute('role', 'alert');
    overlay.setAttribute('aria-live', 'assertive');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:start center;padding:12vh 12px 20px;background:rgba(18,0,0,.78);box-sizing:border-box;';
    const panel = document.createElement('section');
    panel.style.cssText = 'width:min(100%,420px);box-sizing:border-box;padding:18px 16px;border:3px solid #ff2525;border-radius:16px;background:#250609;color:#fff;text-align:center;font:800 19px/1.35 system-ui,sans-serif;box-shadow:0 0 18px #f00,0 0 48px #f006;';
    const sirens = document.createElement('div');
    sirens.textContent = '🚨  🚨  🚨';
    sirens.style.cssText = 'font-size:30px;letter-spacing:5px;margin-bottom:8px;';
    const heading = document.createElement('div');
    heading.textContent = 'MODERATION ALERT';
    heading.style.cssText = 'font-size:23px;color:#ff4545;letter-spacing:1px;text-shadow:0 0 12px #f00;';
    const detail = document.createElement('p');
    detail.textContent = 'One of your posts appears to have been removed or hidden by moderation.';
    detail.style.cssText = 'font-size:13px;font-weight:600;margin:8px 0 0;color:#fff;';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Dismiss';
    close.style.cssText = 'margin-top:14px;padding:8px 16px;border:1px solid #ff7777;border-radius:8px;background:#7d1018;color:white;font:700 13px system-ui,sans-serif;';
    close.addEventListener('click', () => overlay.remove());
    panel.append(sirens, heading, detail, close);
    overlay.append(panel);
    document.body.append(overlay);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && panel.animate) {
      panel.animate([{ transform: 'scale(.88)', opacity: .4 }, { transform: 'scale(1.04)', opacity: 1 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, easing: 'ease-out' });
      sirens.animate([{ opacity: 1 }, { opacity: .25 }, { opacity: 1 }], { duration: 650, iterations: 6 });
    }
    setTimeout(() => overlay.remove(), 15000);
  }

  function start() {
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type !== 'childList') continue;
        const removedOwnPost = [...record.removedNodes].some(isOwnPost);
        if (!removedOwnPost) continue;
        const candidates = [...record.addedNodes].filter(node => node instanceof Element);
        const hasNotice = candidates.some(moderationNotice) ||
          (record.target instanceof Element && moderationNotice(record.target));
        if (!hasNotice) continue;
        const key = location.pathname + ':' + (record.target.textContent || '').slice(0, 180);
        if (alerted.has(key)) continue;
        alerted.add(key);
        showAlert();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();