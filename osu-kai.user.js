// ==UserScript==
// @name         osu! Kai
// @namespace    https://github.com/SayamaKaede
// @version      0.0.7
// @description  osu! の Web サイトで、かゆいところに手が届く Tampermonkey 専用のスクリプト。左下の「Kai」からオプションを開く
// @author       SayamaKaede
// @homepageURL  https://github.com/SayamaKaede/osu-kai
// @updateURL    https://raw.githubusercontent.com/SayamaKaede/osu-kai/main/osu-kai.user.js
// @downloadURL  https://raw.githubusercontent.com/SayamaKaede/osu-kai/main/osu-kai.user.js
// @match        https://osu.ppy.sh/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @run-at       document-idle
// ==/UserScript==

(() => {
    'use strict';

    const page = typeof unsafeWindow === 'undefined' ? window : unsafeWindow;

    const japanese = () => String(page.currentLocale ?? document.documentElement.lang).startsWith('ja');

    const WORDS = {
        ja: {
            all: '全員',
            mutual: '相互',
            oneWay: '片思い',
            becameMutual: '相互になった',
            lostMutual: '相互じゃなくなった',
            added: '追加した',
            renamed: '名前が変わった',
            removed: 'いなくなった',
            record: '既読にする',
            people: (label, count) => `${label} ${count}人`,
            separator: '、',
            more: (rest) => ` ほか${rest}人`,
            sinceTip: (when) => `${when} 以降`,
            firstTime: '前回の記録がないので、変化は次回から表示されます。',
            notLoggedIn: 'ログインしていないので、フレンド一覧を取得できません。',
            missing: (what) => `ページに ${what} がありません。osu! 側の作りが変わった可能性があります。`,
            noCards: 'ページ側のカードが見つからなかったので、絞り込みは動作しません。osu! 側の作りが変わった可能性があります。',
            emptyFilter: '該当する人は、いま表示されているカードの中にいません。検索欄と、公式の絞り込み（Relationship や Online/Offline）も確認してください。',
            playcount: '自分のプレイ回数',
            playcountMissing: (reason) => `自分のプレイ回数を取得できません: ${reason}`,
            alternateMissing: (reason) => `別の表記を取得できません: ${reason}`,
            previewMissing: (reason) => `難易度の数値を取得できません: ${reason}`,
            search: '名前で検索',
            options: 'osu! Kai のオプション',
            dateFormat: '日付の形式',
            friendsPage: 'フレンドページ',
            friendsFeature: 'フレンド機能の拡張',
            beatmapPage: '譜面ページ',
            playcountFeature: '自分のプレイ回数を表示',
            alternateFeature: 'タイトル・アーティストのもう片方の言語をマウスを合わせて表示',
            previewFeature: 'マウスを合わせた難易度のステータスとクリア率を表示',
            searchPage: '譜面の検索',
            searchFeature: '検索欄に項目のボタンを表示',
            profilePage: 'プロフィール',
            guestFeature: 'GD 欄で、そのユーザーの難易度をハイライト',
            guestMissing: (reason) => `GD の難易度を取得できません: ${reason}`,
            guestMoreFeature: 'Pending・Graveyard の GD の譜面も表示',
            guestPending: 'ゲスト難易度のPendingビートマップ',
            guestGraveyard: 'ゲスト難易度のGraveyardビートマップ',
            guestSignedOut: 'osu!にログインすると表示されます',
            loading: '読み込み中…',
            yearsFeature: '譜面を年でハイライト',
            years: '年でハイライト',
            yearsFrom: '年の範囲の片方',
            yearsTo: '年の範囲のもう片方',
            yearsDates: '日付の種類',
            thisYear: '今年',
            yearsRanked: 'Ranked',
            yearsRankedTip: 'Ranked・Approved・Qualified・Loved になった日',
            yearsSubmitted: 'アップロード',
            yearsSubmittedTip: '最初にアップロードされた日',
            yearsUpdated: '最終更新',
            yearsUpdatedTip: '最後に更新された日。Ranked などの譜面は、Ranked になった日で判定します',
            yearsMatch: '複数選んだときの条件',
            yearsAnyTip: '選んだ日付のどれかが範囲に入る譜面',
            yearsAllTip: '選んだ日付がすべて範囲に入る譜面',
            yearsPartial: '表示中の譜面だけの数です。残りを表示すると増えることがあります',
            yearsMissing: (reason) => `譜面の日付を取得できません: ${reason}`,
            searchIn: '検索する項目',
            back: '戻る',
            close: '閉じる',
        },
        en: {
            all: 'All',
            mutual: 'Mutual',
            oneWay: 'Non-mutual',
            becameMutual: 'Became mutual',
            lostMutual: 'No longer mutual',
            added: 'Added',
            renamed: 'Renamed',
            removed: 'Removed',
            record: 'Mark as read',
            people: (label, count) => `${label}: ${count}`,
            separator: ', ',
            more: (rest) => ` and ${rest} more`,
            sinceTip: (when) => `Since ${when}`,
            firstTime: 'No previous record yet. Changes will appear from your next visit.',
            notLoggedIn: 'You are not logged in, so the friend list cannot be read.',
            missing: (what) => `The page has no ${what}. The osu! website may have changed.`,
            noCards: 'The friend cards on the page were not found, so filtering does not work. The osu! website may have changed.',
            emptyFilter: 'No one here matches. Check the search box and the official filters (Relationship and Online/Offline) too.',
            playcount: 'Personal Plays',
            playcountMissing: (reason) => `Personal Plays unavailable: ${reason}`,
            alternateMissing: (reason) => `Alternate spelling unavailable: ${reason}`,
            previewMissing: (reason) => `Difficulty stats unavailable: ${reason}`,
            search: 'Search by name',
            options: 'osu! Kai options',
            dateFormat: 'Date format',
            friendsPage: 'Friends page',
            friendsFeature: 'Extended friend features',
            beatmapPage: 'Beatmap page',
            playcountFeature: 'Show Personal Plays',
            alternateFeature: 'Show title and artist in the other language on hover',
            previewFeature: 'Show the stats and success rate of the difficulty you hover',
            searchPage: 'Beatmap search',
            searchFeature: 'Show field buttons in the search box',
            profilePage: 'Profile',
            guestFeature: "Highlight the user's own difficulties in guest beatmaps",
            guestMissing: (reason) => `Guest difficulties unavailable: ${reason}`,
            guestMoreFeature: 'Show pending and graveyard guest beatmaps too',
            guestPending: 'Pending Guest Beatmaps',
            guestGraveyard: 'Graveyarded Guest Beatmaps',
            guestSignedOut: 'Sign in to osu! to see these',
            loading: 'loading…',
            yearsFeature: 'Highlight beatmaps by year',
            years: 'Highlight by year',
            yearsFrom: 'One end of the year range',
            yearsTo: 'Other end of the year range',
            yearsDates: 'Dates to check',
            thisYear: 'This year',
            yearsRanked: 'Ranked',
            yearsRankedTip: 'The day it became Ranked, Approved, Qualified or Loved',
            yearsSubmitted: 'Submitted',
            yearsSubmittedTip: 'The day it was first uploaded',
            yearsUpdated: 'Updated',
            yearsUpdatedTip: 'The day it was last updated. Ranked beatmaps and the like use the day they became Ranked',
            yearsMatch: 'When several dates are selected',
            yearsAnyTip: 'At least one selected date is in the range',
            yearsAllTip: 'Every selected date is in the range',
            yearsPartial: 'Counts only the beatmaps shown so far. Showing the rest may raise it',
            yearsMissing: (reason) => `Beatmap dates unavailable: ${reason}`,
            searchIn: 'Search in',
            back: 'Back',
            close: 'Close',
        },
    };

    const words = () => WORDS[japanese() ? 'ja' : 'en'];

    function osuText(key, replacements = {}) {
        for (const locale of [page.currentLocale, page.fallbackLocale]) {
            const found = page.Lang.get(key, replacements, locale);

            if (found && found !== key) return found;
        }

        return key;
    }

    const PREFERENCE_DEFAULTS = {
        beatmapset_card_size: 'normal',
        beatmapset_show_anime_cover: true,
        beatmapset_show_nsfw: false,
        beatmapset_title_show_original: false,
    };

    let preferenceWarned = false;

    function preference(name) {
        const value = page.osuCore?.userPreferences?.get(name);

        if (value != null) return value;

        if (!preferenceWarned) console.warn('[osu! Kai]', words().missing(`osuCore.userPreferences ${name}`));
        preferenceWarned = true;

        return PREFERENCE_DEFAULTS[name];
    }

    const hasGM = typeof GM_getValue === 'function';

    const store = {
        get(key, fallback) {
            const raw = hasGM ? GM_getValue(key, null) : localStorage.getItem(key);
            if (raw == null) return fallback;
            try {
                return JSON.parse(raw);
            } catch {
                return fallback;
            }
        },
        set(key, value) {
            const raw = JSON.stringify(value);
            if (hasGM) GM_setValue(key, raw);
            else localStorage.setItem(key, raw);
        },
        remove(key) {
            if (hasGM) GM_deleteValue(key);
            else localStorage.removeItem(key);
        },
    };

    const KEY = {
        snapshot: 'osu-friends:snapshot',
        options: 'osu-kai:options',
        credits: 'osu-kai:credits',
    };

    const DATE_FORMATS = ['yyyy/mm/dd', 'mm/dd/yyyy', 'dd/mm/yyyy', 'yyyy-mm-dd'];

    const DEFAULT_OPTIONS = {
        dateFormat: DATE_FORMATS[0], friends: true, playcount: true, alternate: true, preview: true, search: true, guest: true, guestMore: true,
        years: true, yearFilter: { from: 'now', to: 'now', match: 'any' },
    };

    function options() {
        return { ...DEFAULT_OPTIONS, ...store.get(KEY.options, {}) };
    }

    function setOption(key, value) {
        store.set(KEY.options, { ...store.get(KEY.options, {}), [key]: value });
    }

    function formatDate(iso, format = options().dateFormat) {
        const date = new Date(iso);
        const pad = (n) => String(n).padStart(2, '0');
        const parts = { yyyy: String(date.getFullYear()), mm: pad(date.getMonth() + 1), dd: pad(date.getDate()) };
        const day = (DATE_FORMATS.includes(format) ? format : DATE_FORMATS[0]).replace(/yyyy|mm|dd/g, (token) => parts[token]);

        return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }

    const LEGACY_KEYS = ['osu-friends:config', 'osu-friends:token', 'osu-friends:state'];

    class Trouble extends Error {}

    function readFriends() {
        const currentUser = page.currentUser;

        if (currentUser?.id == null) throw new Trouble(words().notLoggedIn);

        const relations = currentUser.friends;

        if (!Array.isArray(relations)) throw new Trouble(words().missing('currentUser.friends'));

        if (relations.length > 0 && !('mutual' in relations[0])) {
            throw new Trouble(words().missing('currentUser.friends[].mutual'));
        }

        const element = document.getElementById('json-users');

        if (!element) throw new Trouble(words().missing('#json-users'));

        const users = new Map(JSON.parse(element.textContent).map((user) => [user.id, user]));

        return relations
            .filter((relation) => relation.relation_type == null || relation.relation_type === 'friend')
            .map((relation) => {
                const user = users.get(relation.target_id) ?? {};

                return {
                    id: relation.target_id,
                    mutual: Boolean(relation.mutual),
                    username: user.username ?? String(relation.target_id),
                    country_code: user.country_code ?? null,
                };
            })
            .sort((a, b) => a.username.localeCompare(b.username, 'ja'));
    }

    function compare(previous, people) {
        if (!previous) return { taken_at: null, becameMutual: [], lostMutual: [], added: [], renamed: [], removed: [] };

        const before = new Map(previous.friends.map((person) => [person.id, person]));
        const now = new Set(people.map((person) => person.id));

        const isRealName = (person) => person.username !== String(person.id);

        return {
            taken_at: previous.taken_at,
            becameMutual: people.filter((p) => before.has(p.id) && p.mutual && !before.get(p.id).mutual),
            lostMutual: people.filter((p) => before.has(p.id) && !p.mutual && before.get(p.id).mutual),
            added: people.filter((p) => !before.has(p.id)),
            renamed: people
                .filter((p) => before.has(p.id) && isRealName(p) && isRealName(before.get(p.id)) && p.username !== before.get(p.id).username)
                .map((p) => ({ ...p, previous_username: before.get(p.id).username })),
            removed: previous.friends.filter((p) => !now.has(p.id)),
        };
    }

    function changeCount(changes) {
        return changes.becameMutual.length + changes.lostMutual.length + changes.added.length + changes.renamed.length + changes.removed.length;
    }

    function findCards() {
        const container = document.querySelector('.user-cards');
        const cards = new Map();

        if (!container) return { container: null, cards };

        for (const card of container.children) {
            const link = card.querySelector('a[href*="/users/"]');
            const found = link?.getAttribute('href')?.match(/\/users\/(\d+)/);

            if (found) cards.set(Number(found[1]), card);
        }

        return { container, cards };
    }

    const CSS = `
.kai-panel {
  background: hsl(var(--hsl-b5)); padding: 12px 10px;
  color: hsl(var(--hsl-c1)); font-size: 13px; line-height: 1.7;
}
@media (min-width: 900px) { .kai-panel { padding: 12px 50px; } }
.kai-search {
  display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; width: 200px;
  background: hsl(var(--hsl-b6)); border: 1px solid hsla(var(--hsl-c1), .08); border-radius: 8px; color: hsl(var(--hsl-c2));
}
.kai-search:focus-within { border-color: hsl(var(--hsl-pink-1)); }
.kai-search input {
  flex: 1; min-width: 0; height: 100%; padding: 0; background: none; border: none; outline: none;
  color: hsl(var(--hsl-c1)); font: inherit;
}
.kai-search input::placeholder { color: hsl(var(--hsl-c2)); opacity: .7; }
.kai-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.kai-row + .kai-row, .kai-row + .kai-note, .kai-note + .kai-row { margin-top: 8px; }
.kai-group { display: flex; gap: 2px; align-items: center; }
.kai-sep { width: 1px; align-self: stretch; margin: 4px 8px; background: hsl(var(--hsl-b3)); }
.kai-spacer { flex: 1; }
.kai-icon {
  display: inline-flex; align-items: center; gap: 4px; height: 32px; min-width: 32px; padding: 0 8px;
  background: none; border: none; border-radius: 8px; color: hsl(var(--hsl-c2)); font: inherit; cursor: pointer;
}
.kai-icon:focus-visible, .kai-options-button:focus-visible, .kai-back:focus-visible {
  outline: 2px solid hsl(var(--hsl-pink-1)); outline-offset: 2px;
}
.kai-link:focus-visible { outline: 2px solid hsl(var(--hsl-pink-1)); outline-offset: -2px; }
.kai-icon:hover { background: hsl(var(--hsl-b4)); color: hsl(var(--hsl-c1)); }
.kai-icon[aria-pressed="true"] { background: hsl(var(--hsl-b3)); color: hsl(var(--hsl-l1)); }
.kai-icon:disabled { opacity: .35; cursor: default; background: none; color: hsl(var(--hsl-c2)); }
.kai-icon .fas { font-size: 14px; width: 16px; text-align: center; }
.kai-num { font-size: 12px; font-variant-numeric: tabular-nums; }
.kai-note { color: hsl(var(--hsl-c2)); }
.kai-warn { color: hsl(var(--hsl-red-light, 0 100% 70%)); }
.kai-changes { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.kai-change .fas { margin-right: 8px; }
.kai-options-button {
  position: fixed; left: 24px; bottom: 24px; z-index: 9999;
  display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 16px;
  background: hsl(var(--hsl-b5)); border: 1px solid hsla(var(--hsl-c1), .08); border-radius: 18px;
  color: hsl(var(--hsl-pink-1)); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background-color .15s ease-out;
}
.kai-options-button:hover { background: hsl(var(--hsl-b4)); }
.kai-options {
  position: fixed; left: 24px; bottom: 72px; z-index: 10000; width: 300px; max-width: calc(100vw - 48px); overflow: hidden;
  background: hsl(var(--hsl-b4)); border: 1px solid hsla(var(--hsl-c1), .08); border-radius: 12px;
  color: hsl(var(--hsl-c1)); font-size: 13px; line-height: 1.6;
}
.kai-options__head {
  display: flex; align-items: center; gap: 4px; height: 44px; padding: 0 8px;
  border-bottom: 1px solid hsla(var(--hsl-c1), .08); font-size: 14px; font-weight: 600;
}
.kai-back {
  display: inline-flex; align-items: center; gap: 4px; flex: none; height: 28px; padding: 0 8px 0 4px;
  background: none; border: none; border-radius: 8px; color: hsl(var(--hsl-c2)); font: inherit; font-size: 13px; font-weight: 400; cursor: pointer;
  transition: background-color .15s ease-out, color .15s ease-out;
}
.kai-back[hidden] { display: none; }
.kai-back:hover { background: hsl(var(--hsl-b5)); color: hsl(var(--hsl-c1)); }
.kai-back .fas { font-size: 11px; width: 12px; text-align: center; }
.kai-stack__titles { position: relative; flex: 1; align-self: stretch; min-width: 0; }
.kai-stack__title {
  position: absolute; left: 8px; right: 0; top: 50%; transform: translateY(-50%); transform-origin: left center; pointer-events: none;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.kai-stack { position: relative; overflow: hidden; }
.kai-stack__page {
  position: absolute; left: 0; right: 0; top: 0; max-height: calc(100vh - 160px); overflow-y: auto; overscroll-behavior: contain;
  padding: 4px 16px 16px; background: hsl(var(--hsl-b4)); scrollbar-width: thin;
}
.kai-stack__page--top { box-shadow: -8px 0 24px -12px rgb(0 0 0 / .4); }
.kai-stack__shade { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; }
.kai-options__section { margin: 12px 0 4px; font-size: 12px; font-weight: 600; color: hsl(var(--hsl-c2)); }
.kai-options__box { overflow: hidden; background: hsl(var(--hsl-b5)); border-radius: 8px; }
.kai-options__box > * + * { border-top: 1px solid hsla(var(--hsl-c1), .08); }
.kai-options__box:first-child { margin-top: 12px; }
.kai-toggle { display: grid; grid-template-columns: 1fr auto; column-gap: 16px; align-items: center; padding: 8px 12px; cursor: pointer; }
.kai-link {
  display: grid; grid-template-columns: 1fr auto 12px; column-gap: 8px; align-items: center; width: 100%; padding: 8px 12px;
  background: none; border: none; color: inherit; font: inherit; text-align: left; cursor: pointer;
  transition: background-color .15s ease-out;
}
.kai-link:hover:not(:disabled) { background: hsla(var(--hsl-c1), .04); }
.kai-link:disabled { opacity: .45; cursor: default; }
.kai-link__detail { color: hsl(var(--hsl-c2)); font-variant-numeric: tabular-nums; }
.kai-link .fas { font-size: 11px; color: hsl(var(--hsl-c2)); text-align: center; }
.kai-link .fa-check { color: hsl(var(--hsl-pink-1)); }
.kai-link[aria-pressed="false"] .fa-check { visibility: hidden; }
.kai-switch {
  position: relative; flex: none; width: 32px; height: 18px; padding: 0; border: 0; border-radius: 9px; cursor: pointer;
  background: hsla(var(--hsl-c1), .2);
}
.kai-switch i {
  position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 7px;
  background: hsl(var(--hsl-c1)); will-change: transform, width;
}
.kai-switch:focus-visible { outline: 2px solid hsl(var(--hsl-pink-1)); outline-offset: 2px; }
.kai-scope__item {
  display: inline-flex; align-items: center; gap: 8px; height: 24px; padding: 0 12px; border: 0; border-radius: 12px;
  background: hsla(var(--hsl-c1), .06); color: hsl(var(--hsl-l2)); font: inherit; line-height: 1; cursor: pointer;
  transition: background-color .15s ease-out, color .15s ease-out;
}
.kai-scope__item:hover { background: hsla(var(--hsl-c1), .12); color: hsl(var(--hsl-l1)); }
.kai-scope__item .fas { font-size: 11px; color: inherit; opacity: .7; }
.kai-scope__item:focus-visible { outline: 2px solid hsl(var(--hsl-pink-1)); outline-offset: 2px; }
.kai-scope .beatmapsets-search-filter__header, .kai-scope__header { white-space: nowrap; }
.kai-scope .beatmapsets-search-filter__items { gap: 8px; align-items: center; }
.quick-search-input.kai-scope-host { flex-wrap: wrap; }
.kai-scope--line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.kai-scope--line .kai-scope__header { color: hsl(var(--hsl-c1)); margin-right: 4px; }
.kai-scope--quick { order: 1; flex-basis: 100%; margin-top: 12px; font-size: 14px; }
.kai-scope--sticky { margin: 4px 0 8px; }
.beatmapset-panel__beatmap-dot.kai-gd { margin: 0 3px; outline: 1px solid hsl(var(--hsl-c1)); outline-offset: 1px; }
.beatmaps-popup-item.kai-gd { background: hsla(var(--hsl-c1), .1); border-radius: 4px; }
.kai-years { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin: 12px 0 16px; color: hsl(var(--hsl-c1)); font-size: 13px; line-height: 1; }
.kai-years__group { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.kai-years__group[hidden] { display: none; }
.kai-years__label { color: hsl(var(--hsl-c2)); }
.kai-years__select { position: relative; display: inline-flex; align-items: center; }
.kai-years__select select {
  appearance: none; height: 24px; margin: 0; padding: 0 28px 0 12px; border: 0; border-radius: 12px;
  background: hsla(var(--hsl-c1), .06); color: hsl(var(--hsl-l1)); font: inherit; font-variant-numeric: tabular-nums; cursor: pointer;
  transition: background-color .15s ease-out;
}
.kai-years__select select:hover { background: hsla(var(--hsl-c1), .12); }
.kai-years__select option { background: hsl(var(--hsl-b4)); color: hsl(var(--hsl-c1)); }
.kai-years__select .fas { position: absolute; right: 12px; font-size: 10px; color: hsl(var(--hsl-l2)); pointer-events: none; }
.kai-years .kai-scope__item[aria-checked="true"], .kai-years .kai-scope__item[aria-pressed="true"] { background: hsla(var(--hsl-c1), .16); color: hsl(var(--hsl-l1)); }
.kai-years .kai-scope__item[aria-checked="true"] .fas { color: hsl(var(--hsl-pink-1)); opacity: 1; }
.kai-years__match { display: flex; border-radius: 12px; background: hsla(var(--hsl-c1), .06); }
.kai-years__match .kai-scope__item { background: none; }
.kai-years__select select:focus-visible { outline: 2px solid hsl(var(--hsl-pink-1)); outline-offset: 2px; }
.beatmapset-panel[data-kai-year]::after {
  content: ""; position: absolute; inset: 0; z-index: 1; border-radius: 10px; pointer-events: none;
  box-shadow: inset 0 0 0 1px hsl(var(--hsl-h1));
}
.beatmapset-panel--beatmaps-popup-visible[data-kai-year]::after { border-radius: 10px 10px 0 0; clip-path: inset(0 0 1px); }
.kai-years-count { margin-left: 12px; color: hsl(var(--hsl-l1)); font-size: .8em; font-variant-numeric: tabular-nums; }
.kai-guest__section > .title { cursor: pointer; }
.kai-guest__section > .title:focus-visible { outline: 2px solid hsl(var(--hsl-pink-1)); outline-offset: 2px; }
.kai-guest__section--folded > .title { opacity: .64; }
.kai-guest__section--folded > :not(.title) { display: none; }
.kai-guest__notice { color: hsl(var(--hsl-f1)); font-size: 12px; margin-top: 10px; }
.kai-guest-replaced { display: none !important; }
`;

    function ensureStyle() {
        if (!document.getElementById('kai-style')) {
            document.head.append(Object.assign(document.createElement('style'), { id: 'kai-style', textContent: CSS }));
        }
    }

    function panel() {
        ensureStyle();

        const element = document.createElement('div');
        element.className = 'kai-panel';

        const list = document.querySelector('.user-list');
        const toolbar = document.querySelector('.user-list__toolbar');

        if (toolbar) toolbar.before(element);
        else if (list) list.prepend(element);
        else document.querySelector('.osu-page')?.prepend(element);

        return element;
    }

    function row(...children) {
        const element = document.createElement('div');
        element.className = 'kai-row';
        element.append(...children);
        return element;
    }

    function text(content, className = '') {
        const element = document.createElement('div');
        element.className = className;
        element.textContent = content;
        return element;
    }

    function iconButton(icon, label, count, onClick) {
        const element = document.createElement('button');
        element.className = 'kai-icon';
        element.type = 'button';
        element.title = label;
        element.setAttribute('aria-label', count == null ? label : words().people(label, count));
        element.onclick = onClick;

        const glyph = document.createElement('span');
        glyph.className = `fas ${icon}`;
        element.append(glyph);

        if (count != null) {
            const number = document.createElement('span');
            number.className = 'kai-num';
            number.textContent = String(count);
            element.append(number);
        }

        return element;
    }

    function nameSpans(people, name, since, limit = 10) {
        const w = words();
        const nodes = [];

        people.slice(0, limit).forEach((person, index) => {
            if (index > 0) nodes.push(w.separator);

            const element = Object.assign(document.createElement('span'), { className: 'kai-name', textContent: name(person) });
            element.dataset.since = since;
            element.title = w.sinceTip(formatDate(since));
            nodes.push(element);
        });

        if (people.length > limit) nodes.push(w.more(people.length - limit));

        return nodes;
    }

    function refreshDates() {
        for (const element of document.querySelectorAll('.kai-name[data-since]')) {
            element.title = words().sinceTip(formatDate(element.dataset.since));
        }
    }

    function show(host, people, changes, cards) {
        host.textContent = '';

        const mutual = people.filter((person) => person.mutual);
        const oneWay = people.filter((person) => !person.mutual);

        const w = words();

        const views = [
            [['fa-users', w.all, people], ['fa-user-friends', w.mutual, mutual], ['fa-user', w.oneWay, oneWay]],
            [
                ['fa-user-check', w.becameMutual, changes.becameMutual],
                ['fa-user-times', w.lostMutual, changes.lostMutual],
                ['fa-user-plus', w.added, changes.added],
                ['fa-user-edit', w.renamed, changes.renamed],
            ],
        ];

        const record = () => {
            store.set(KEY.snapshot, { taken_at: new Date().toISOString(), friends: people });
            location.reload();
        };

        const bar = row();
        const filterButtons = [];
        let everyone = null;

        const select = (element, group) => {
            for (const other of filterButtons) other.setAttribute('aria-pressed', 'false');
            element.setAttribute('aria-pressed', 'true');
            cards.apply(element === everyone ? null : group);
        };

        views.forEach((set, index) => {
            if (index > 0) bar.append(Object.assign(document.createElement('span'), { className: 'kai-sep' }));

            const group = Object.assign(document.createElement('div'), { className: 'kai-group' });

            for (const [icon, label, members] of set) {
                const element = iconButton(icon, label, members.length, () => {
                    if (element.getAttribute('aria-pressed') === 'true' && element !== everyone) select(everyone, people);
                    else select(element, members);
                });

                const isEveryone = members === people;
                if (isEveryone) everyone = element;
                element.disabled = members.length === 0 && !isEveryone;
                element.setAttribute('aria-pressed', String(isEveryone));
                filterButtons.push(element);
                group.append(element);
            }

            if (index === views.length - 1) group.append(iconButton('fa-save', w.record, null, record));

            bar.append(group);
        });

        const search = Object.assign(document.createElement('label'), { className: 'kai-search' });
        const input = Object.assign(document.createElement('input'), { type: 'search', placeholder: w.search });
        input.setAttribute('aria-label', w.search);
        input.oninput = () => cards.search(input.value);
        input.onkeydown = (event) => {
            if (event.key !== 'Escape') return;
            input.value = '';
            cards.search('');
        };
        search.append(Object.assign(document.createElement('span'), { className: 'fas fa-search' }), input);

        bar.append(
            Object.assign(document.createElement('span'), { className: 'kai-spacer' }),
            search,
        );

        host.append(bar);

        if (changes.taken_at === null) {
            host.append(text(w.firstTime, 'kai-note'));
        } else if (changeCount(changes) > 0) {
            const line = text('', 'kai-note kai-changes');
            const groups = [
                ['fa-user-check', w.becameMutual, changes.becameMutual],
                ['fa-user-times', w.lostMutual, changes.lostMutual],
                ['fa-user-plus', w.added, changes.added],
                ['fa-user-edit', w.renamed, changes.renamed, (person) => `${person.previous_username} → ${person.username}`],
                ['fa-user-minus', w.removed, changes.removed],
            ];

            for (const [icon, label, group, name = (person) => person.username] of groups) {
                if (group.length === 0) continue;

                const item = Object.assign(document.createElement('span'), { className: 'kai-change' });
                const glyph = Object.assign(document.createElement('span'), { className: `fas ${icon}`, title: label });
                glyph.setAttribute('aria-label', label);

                item.append(glyph, ...nameSpans(group, name, changes.taken_at));
                line.append(item);
            }

            host.append(line);
        }

        host.append(cards.notice);

        if (!cards.container) {
            host.append(text(w.noCards, 'kai-warn'));
        }
    }

    let cardObserver = null;

    function cardFilter(people) {
        let found = findCards();
        let showing = null;
        let query = '';

        const usernames = new Map(people.map((person) => [person.id, person.username.toLowerCase()]));

        const notice = Object.assign(document.createElement('div'), {
            className: 'kai-note',
            textContent: words().emptyFilter,
            hidden: true,
        });

        const paint = () => {
            let visible = 0;

            for (const [id, card] of found.cards) {
                const show = (showing === null || showing.has(id)) && (query === '' || (usernames.get(id) ?? '').includes(query));
                card.style.display = show ? '' : 'none';
                if (show) visible += 1;
            }

            notice.hidden = (showing === null && query === '') || visible > 0;
        };

        cardObserver?.disconnect();
        cardObserver = null;

        if (found.container) {
            cardObserver = new MutationObserver(() => {
                found = findCards();
                paint();
            });

            cardObserver.observe(found.container, { childList: true });
        }

        return {
            container: found.container,
            notice,
            apply(people) {
                showing = people === null ? null : new Set(people.map((person) => person.id));
                paint();
            },
            search(text) {
                query = text.trim().toLowerCase();
                paint();
            },
        };
    }

    function waitFor(selector, timeout = 8000) {
        return new Promise((resolve) => {
            if (document.querySelector(selector)) return resolve(true);

            const observer = new MutationObserver(() => {
                if (!document.querySelector(selector)) return;
                observer.disconnect();
                resolve(true);
            });

            observer.observe(document.body, { childList: true, subtree: true });

            setTimeout(() => {
                observer.disconnect();
                resolve(false);
            }, timeout);
        });
    }

    async function run() {
        await waitFor('.user-list');

        if (!options().friends) return;

        const host = panel();

        for (const key of LEGACY_KEYS) store.remove(key);

        try {
            const people = readFriends();
            const previous = store.get(KEY.snapshot, null);
            const changes = compare(previous, people);

            if (previous === null || changeCount(changes) === 0) {
                store.set(KEY.snapshot, { taken_at: new Date().toISOString(), friends: people });
            }

            await waitFor('.user-cards');

            if (!host.isConnected) return;

            show(host, people, changes, cardFilter(people));
        } catch (trouble) {
            host.textContent = '';
            host.append(text(String(trouble.message ?? trouble), 'kai-warn'));
        }
    }

    let playcountObserver = null;
    let pickerHover = null;
    let playcountPaint = null;

    function readPlaycounts() {
        const element = document.getElementById('json-beatmapset');

        if (!element) throw new Trouble(words().missing('#json-beatmapset'));

        const beatmaps = JSON.parse(element.textContent).beatmaps ?? [];

        if (beatmaps.length > 0 && !('current_user_playcount' in beatmaps[0])) {
            throw new Trouble(words().missing('#json-beatmapset .beatmaps[].current_user_playcount'));
        }

        return new Map(beatmaps.map((beatmap) => [beatmap.id, beatmap.current_user_playcount ?? 0]));
    }

    function pickerTarget(href) {
        const found = href?.match(/#(\w+)\/(\d+)/);
        return found ? { mode: found[1], id: Number(found[2]) } : null;
    }

    function activePickerHref() {
        return document.querySelector('.beatmapset-beatmap-picker__beatmap--active')?.getAttribute('href') ?? null;
    }

    async function runPlaycount() {
        if (page.currentUser?.id == null) return;

        if (!(await waitFor('.beatmapset-header__beatmap-picker-box .beatmapset-header__value'))) return;

        if (!options().playcount) return;

        ensureStyle();

        const value = document.createElement('span');
        value.className = 'beatmapset-header__value kai-playcount';

        const icon = document.createElement('span');
        icon.className = 'beatmapset-header__value-icon';
        icon.append(Object.assign(document.createElement('span'), { className: 'fas fa-user' }));

        const number = document.createElement('span');
        number.className = 'beatmapset-header__value-name';

        value.append(icon, number);

        const w = words();

        let counts;

        try {
            counts = readPlaycounts();
        } catch (trouble) {
            number.textContent = '?';
            value.title = w.playcountMissing(trouble.message);
            document.querySelector('.beatmapset-header__beatmap-picker-box .beatmapset-header__value').after(value);
            return;
        }

        const paint = () => {
            const id = pickerTarget(pickerHover ?? activePickerHref())?.id ?? null;
            const count = id == null ? null : counts.get(id);
            const label = count == null ? '-' : page.defaultNumberFormatter.format(count);

            if (number.textContent !== label) number.textContent = label;
            value.title = w.playcount;

            if (!value.isConnected) {
                document.querySelector('.beatmapset-header__beatmap-picker-box .beatmapset-header__value')?.after(value);
            }
        };

        paint();
        playcountPaint = paint;

        playcountObserver?.disconnect();
        playcountObserver = new MutationObserver(paint);
        playcountObserver.observe(document.querySelector('.beatmapset-header') ?? document.body, {
            subtree: true, childList: true, attributes: true, attributeFilter: ['class'],
        });
    }

    const STAT_ROWS = { cs: 'cs', 'cs-mania': 'cs', drain: 'drain', accuracy: 'accuracy', ar: 'ar', stars: 'difficulty_rating' };
    const BASIC_STATS = ['total_length', 'bpm', 'count_circles', 'count_sliders'];

    function formatDuration(seconds) {
        const two = (part) => String(part).padStart(2, '0');
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor(seconds / 60) % 60;

        return hours > 0 ? `${hours}:${two(minutes)}:${two(seconds % 60)}` : `${minutes}:${two(seconds % 60)}`;
    }

    function formatStars(rating) {
        const floored = Number(`${Math.floor(Number(`${rating}e2`))}e-2`);
        return floored.toLocaleString(page.currentLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function paintStats(href = pickerHover) {
        const stats = document.querySelector('.beatmapset-stats');
        const target = pickerTarget(href ?? activePickerHref());

        if (!stats || !target) return;

        const set = readBeatmapset();
        const beatmap = [...(set.beatmaps ?? []), ...(set.converts ?? [])]
            .find((item) => item.id === target.id && item.mode === target.mode);

        if (!beatmap) throw new Trouble(words().missing(`#json-beatmapset ${target.mode}/${target.id}`));

        const value = (key) => {
            if (typeof beatmap[key] !== 'number') throw new Trouble(words().missing(`#json-beatmapset .${key}`));
            return beatmap[key];
        };

        const textOf = (element) => {
            const node = element?.firstChild;
            if (node?.nodeType !== Node.TEXT_NODE || node.nextSibling) throw new Trouble(words().missing('.beatmapset-stats'));
            return node;
        };

        const number = (raw) => page.defaultNumberFormatter.format(raw);
        const texts = [];
        const styles = [];

        const basic = new Map();

        for (const entry of stats.querySelectorAll('.beatmap-basic-stats__entry')) {
            const icon = entry.querySelector('.beatmap-basic-stats__entry-icon')?.style.backgroundImage ?? '';
            const key = icon.match(/\/beatmapset-page\/(\w+)\.svg/)?.[1];

            if (BASIC_STATS.includes(key)) basic.set(key, entry.querySelector(':scope > span'));
        }

        for (const key of BASIC_STATS) {
            if (!basic.has(key)) throw new Trouble(words().missing(`.beatmap-basic-stats__entry (${key})`));

            const raw = value(key);
            let text = number(raw);

            if (key === 'total_length') text = formatDuration(raw);
            else if (key === 'bpm' && raw > 1000) text = '∞';

            texts.push([textOf(basic.get(key)), text]);
        }

        for (const row of stats.querySelectorAll('.beatmap-stats-table tr')) {
            const bar = row.querySelector('.bar--beatmap-stats');
            const prefix = 'bar--beatmap-stats-';
            const label = [...(bar?.classList ?? [])].find((name) => name.startsWith(prefix))?.slice(prefix.length);
            const key = STAT_ROWS[label];

            if (!key) throw new Trouble(words().missing(`.beatmap-stats-table .${prefix}${label ?? '*'}`));

            const raw = value(key);
            texts.push([textOf(row.querySelector('.beatmap-stats-table__value')), key === 'difficulty_rating' ? formatStars(raw) : number(raw)]);
            styles.push([bar, '--fill', `${Math.min(Math.max(raw / 10, 0), 1) * 100}%`]);
        }

        const spinner = document.getElementById('beatmap-basic-stats__entry--spinner-count')?.querySelector(':scope > span')?.firstChild;

        if (spinner?.nodeType === Node.TEXT_NODE && !spinner.nextSibling && typeof beatmap.count_spinners === 'number') {
            texts.push([spinner, number(beatmap.count_spinners)]);
        }

        const success = document.querySelector('.beatmap-success-rate');

        if (success) {
            const plays = value('playcount');
            const passes = value('passcount');
            const rate = passes / Math.max(1, plays);
            const percent = rate.toLocaleString(page.currentLocale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
            const empty = success.querySelector('.beatmap-success-rate__empty');

            if (empty) {
                texts.push([textOf(empty), plays === 0 ? page.Lang.get('beatmapsets.show.info.no_scores') : `${percent} (${playsText(plays, passes)})`]);
            } else {
                const parts = success.querySelector('.beatmap-success-rate__count-text')?.childNodes ?? [];
                const bar = success.querySelector('.bar--beatmap-success-rate');

                if (parts.length !== 5 || [...parts].some((node) => node.nodeType !== Node.TEXT_NODE) || !bar) {
                    throw new Trouble(words().missing('.beatmap-success-rate__count-text'));
                }

                texts.push([parts[0], percent], [parts[3], playsText(plays, passes)]);
                styles.push([bar, '--fill', `${Math.min(Math.max(rate, 0), 1) * 100}%`]);

                const times = beatmap.failtimes;
                const columns = success.querySelectorAll('.stacked-bar-chart--beatmap-fail-rate .stacked-bar-chart__col');

                if (!Array.isArray(times?.exit) || !Array.isArray(times?.fail) || times.exit.length !== times.fail.length) {
                    throw new Trouble(words().missing('#json-beatmapset .failtimes'));
                }

                if (columns.length !== times.exit.length) throw new Trouble(words().missing('.stacked-bar-chart__col'));

                const pairs = times.exit.map((exit, index) => [exit, times.fail[index]]);
                const highest = Math.max(1, ...pairs.map(([exit, fail]) => exit + fail));

                columns.forEach((column, index) => {
                    pairs[index].forEach((count, part) => {
                        const entry = column.querySelector(`.stacked-bar-chart__entry--${part}`);

                        if (!entry) throw new Trouble(words().missing(`.stacked-bar-chart__entry--${part}`));

                        styles.push([entry, 'height', `${100 * count / highest}%`]);
                    });
                });
            }
        }

        for (const [node, text] of texts) {
            if (node.nodeValue !== text) node.nodeValue = text;
        }

        for (const [element, property, setting] of styles) {
            if (element.style.getPropertyValue(property) !== setting) element.style.setProperty(property, setting);
        }
    }

    function playsText(plays, passes) {
        const key = 'beatmapsets.show.info.success_rate_plays';

        for (const locale of [page.currentLocale, page.fallbackLocale]) {
            const text = page.Lang.choice(key, plays, {
                count_delimited: plays.toLocaleString(locale),
                passes: page.defaultNumberFormatter.format(passes),
            }, locale);

            if (text) return text;
        }

        throw new Trouble(words().missing(key));
    }

    function hoverPicker(link) {
        const href = link?.getAttribute('href') ?? null;

        if (href === pickerHover) return;
        pickerHover = href;
        playcountPaint?.();

        if (!options().preview) return;

        try {
            paintStats();
        } catch (trouble) {
            if (!link) throw trouble;
            link.title = words().previewMissing(trouble.message ?? String(trouble));
        }
    }

    document.addEventListener('mouseover', (event) => {
        hoverPicker(event.target.closest?.('.beatmapset-beatmap-picker__beatmap'));
    }, true);

    document.addEventListener('mouseout', (event) => {
        if (!event.relatedTarget) hoverPicker(null);
    }, true);

    const ALTERNATE_FIELDS = [
        ['.beatmapset-header__details-text--title > a', 'title', 'title_unicode'],
        ['.beatmapset-header__details-text--artist > a', 'artist', 'artist_unicode'],
    ];

    let beatmapsetCache = null;

    function readBeatmapset() {
        const element = document.getElementById('json-beatmapset');

        if (!element) throw new Trouble(words().missing('#json-beatmapset'));

        if (beatmapsetCache?.element !== element) {
            beatmapsetCache = { element, data: JSON.parse(element.textContent) };
        }

        return beatmapsetCache.data;
    }

    document.addEventListener('mouseover', (event) => {
        if (!/^\/beatmapsets\/\d+/.test(location.pathname) || !options().alternate) return;

        for (const [selector, romanized, original] of ALTERNATE_FIELDS) {
            const link = event.target.closest?.(selector);

            if (!link) continue;

            let tip = '';

            try {
                const set = readBeatmapset();

                if (!(original in set)) throw new Trouble(words().missing(`#json-beatmapset .${original}`));

                const shown = link.textContent.trim();

                if (shown === set[romanized]) tip = set[original] ?? '';
                else if (shown === set[original]) tip = set[romanized] ?? '';

                if (tip === shown) tip = '';
            } catch (trouble) {
                tip = words().alternateMissing(trouble.message ?? String(trouble));
            }

            if (tip) link.title = tip;
            else link.removeAttribute('title');

            return;
        }
    }, true);

    const SCOPE_KEYS = [['title', 'Title'], ['artist', 'Artist'], ['creator', 'Creator'], ['source', 'Source'], ['tag', 'Tag']];

    const QUERY_KEYS = new Set([
        'title', 'artist', 'creator', 'source', 'difficulty', 'tag', 'featured_artist',
        'star', 'stars', 'dr', 'hp', 'key', 'keys', 'created', 'submitted', 'favourites',
        'ar', 'cs', 'od', 'bpm', 'circles', 'sliders', 'length', 'status', 'ranked', 'updated', 'divisor',
    ]);

    const QUERY_TOKEN = /\b(\w+)(:|=|[<>][:=]?)(("{1,2})(?:\\"|.)*?\4|\S*)/gi;

    function scopeQuery(query, key) {
        const kept = [];

        const free = query
            .replace(QUERY_TOKEN, (token, name) => {
                if (!QUERY_KEYS.has(name.toLowerCase())) return token;
                kept.push(token);
                return ' ';
            })
            .replace(/"/g, '')
            .replace(/\s+/g, ' ')
            .trim();

        if (free) return [...kept, `${key}=""${free}""`].join(' ');

        for (let index = kept.length - 1; index >= 0; index--) {
            const scoped = kept[index].match(/^(\w+)[:=](""(?:\\"|.)*?"")$/);
            const name = scoped?.[1].toLowerCase();

            if (!scoped || !SCOPE_KEYS.some(([scope]) => scope === name)) continue;
            if (name === key) return null;

            kept[index] = `${key}=${scoped[2]}`;
            return kept.join(' ');
        }

        return null;
    }

    function scopeRow(kind) {
        const line = kind !== 'grid';
        const row = document.createElement('div');
        const header = document.createElement('span');
        const items = document.createElement('div');

        row.className = line ? `kai-scope kai-scope--line kai-scope--${kind}` : 'kai-scope beatmapsets-search-filter beatmapsets-search-filter--grid';
        header.className = line ? 'kai-scope__header' : 'beatmapsets-search-filter__header';
        header.textContent = words().searchIn;
        items.className = 'beatmapsets-search-filter__items';

        for (const [key, label] of SCOPE_KEYS) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'kai-scope__item';
            button.dataset.kaiScope = key;
            button.append(label, Object.assign(document.createElement('span'), { className: 'fas fa-level-up-alt' }));
            items.append(button);
        }

        if (line) row.append(header, ...items.children);
        else row.append(header, items);

        return row;
    }

    function placeScopes() {
        if (!options().search) return;

        const grid = document.querySelector('.beatmapsets-search__filter-grid');

        if (grid && !grid.querySelector(':scope > .kai-scope')) {
            ensureStyle();
            grid.prepend(scopeRow('grid'));
        }

        for (const sticky of document.querySelectorAll('.beatmapsets-search--sticky')) {
            if (sticky.querySelector(':scope > .kai-scope')) continue;
            ensureStyle();
            sticky.append(scopeRow('sticky'));
        }

        for (const host of document.querySelectorAll('.quick-search-input')) {
            if (host.querySelector(':scope > .kai-scope')) continue;
            ensureStyle();
            host.classList.add('kai-scope-host');
            host.append(scopeRow('quick'));
        }
    }

    function removeScopes() {
        for (const row of document.querySelectorAll('.kai-scope')) row.remove();
        for (const host of document.querySelectorAll('.kai-scope-host')) host.classList.remove('kai-scope-host');
    }

    let profileOwner = null;

    function profileUserId() {
        const root = document.querySelector('.js-react[data-react="profile-page"]');

        if (!root) throw new Trouble(words().missing('[data-react="profile-page"]'));

        if (profileOwner?.root !== root) {
            const id = JSON.parse(root.dataset.initialData ?? 'null')?.user?.id;

            if (typeof id !== 'number') throw new Trouble(words().missing('data-initial-data .user.id'));
            profileOwner = { root, id };
        }

        return profileOwner.id;
    }

    function reactFiber(element) {
        const key = Object.keys(element).find((name) => name.startsWith('__reactFiber$'));

        return key ? element[key] : null;
    }

    function reactProp(element, name, depth) {
        for (let fiber = reactFiber(element), i = 0; fiber && i < depth; fiber = fiber.return, i++) {
            const value = fiber.memoizedProps?.[name];

            if (value != null) return value;
        }

        throw new Trouble(words().missing(`props.${name}`));
    }

    function listSection(list) {
        for (let fiber = reactFiber(list)?.child; fiber; fiber = fiber.sibling) {
            const data = fiber.memoizedProps?.data;

            if (typeof data === 'string') return data;
        }

        return null;
    }

    const isGuestList = (list) => listSection(list) === 'guestBeatmapsets';

    const credits = (() => {
        const LIFETIME = 7 * 24 * 60 * 60 * 1000;

        const LIMIT = 500;

        const GAP = 1000;

        const SETTLED = ['ranked', 'approved', 'loved'];

        const tried = new Set();

        let queue = [];
        let running = false;
        let blocked = false;

        const isFresh = (entry) => entry != null && (entry.settled || Date.now() - entry.at < LIFETIME);

        function trim(entries) {
            return Object.fromEntries(Object.entries(entries)
                .filter(([, entry]) => isFresh(entry))
                .sort(([, a], [, b]) => b.at - a.at)
                .slice(0, LIMIT));
        }

        const stored = store.get(KEY.credits, {});

        let known = trim(stored);

        if (Object.keys(known).length < Object.keys(stored).length) store.set(KEY.credits, known);

        async function read(id) {
            const response = await fetch(`/beatmapsets/${id}`, { credentials: 'same-origin' });

            if (response.status === 404) return { settled: false, owners: {} };
            if (!response.ok) throw new Trouble(`/beatmapsets/${id}: ${response.status}`);

            const html = new DOMParser().parseFromString(await response.text(), 'text/html');
            const set = JSON.parse(html.getElementById('json-beatmapset')?.textContent ?? 'null');

            if (!set?.beatmaps?.every((beatmap) => Array.isArray(beatmap.owners))) {
                throw new Trouble(words().missing('#json-beatmapset .beatmaps[].owners'));
            }

            return {
                settled: SETTLED.includes(set.status),
                owners: Object.fromEntries(set.beatmaps
                    .filter((beatmap) => beatmap.owners.length > 1)
                    .map((beatmap) => [beatmap.id, beatmap.owners.map((owner) => owner.id)])),
            };
        }

        async function run() {
            running = true;

            while (queue.length > 0) {
                const id = queue.shift();

                tried.add(id);

                try {
                    const answer = await read(id);

                    known = trim({ ...store.get(KEY.credits, {}), [id]: { at: Date.now(), ...answer } });
                    store.set(KEY.credits, known);
                    tried.delete(id);
                } catch (error) {
                    blocked = true;
                    queue = [];
                    console.warn('[osu! Kai]', words().guestMissing(error.message ?? String(error)));
                    break;
                }

                markGuest();
                await new Promise((resolve) => setTimeout(resolve, GAP));
            }

            running = false;
        }

        function want(ids) {
            queue = blocked ? [] : [...new Set(ids)].filter((id) => !tried.has(id) && !isFresh(known[id]));

            if (queue.length > 0 && !running) run();
        }

        function has(beatmap, userId) {
            const entry = known[beatmap.beatmapset_id];

            return isFresh(entry) && (entry.owners[beatmap.id] ?? []).includes(userId);
        }

        return { want, has };
    })();

    const ownsBeatmap = (beatmap, userId) => beatmap.user_id === userId
        || (beatmap.owners ?? []).some((owner) => owner.id === userId)
        || credits.has(beatmap, userId);

    const kaiBeatmaps = new WeakMap();

    function markGuest() {
        if (!options().guest || !location.pathname.startsWith('/users/')) {
            credits.want([]);
            return;
        }

        const lists = document.querySelectorAll('.page-extra__beatmapsets');

        if (lists.length === 0) {
            credits.want([]);
            return;
        }

        const heading = lists[0].closest('.page-extra')?.querySelector('h2, h3');

        try {
            const owner = profileUserId();
            const marks = [];
            const unclear = [];
            const check = (set) => {
                if (!(set.beatmaps ?? []).some((beatmap) => ownsBeatmap(beatmap, owner))) unclear.push(set.id);
            };

            for (const element of document.querySelectorAll('[data-kai-beatmap]')) {
                const beatmap = kaiBeatmaps.get(element);

                if (beatmap) marks.push([element, ownsBeatmap(beatmap, owner)]);
            }

            for (const panel of document.querySelectorAll('.kai-guest .beatmapset-panel')) {
                const set = panelSets.get(panel);

                if (set) check(set);
            }

            const ours = [...lists].filter((list) => reactFiber(list));

            if (ours.length === 0) throw new Trouble(words().missing('.page-extra__beatmapsets __reactFiber'));

            for (const list of ours) {
                if (!isGuestList(list)) continue;

                for (const dot of list.querySelectorAll('.beatmapset-panel__beatmap-dot')) {
                    marks.push([dot, ownsBeatmap(reactProp(dot, 'beatmap', 3), owner)]);
                }

                for (const panel of list.querySelectorAll('.beatmapset-panel')) check(reactProp(panel, 'beatmapset', 8));
            }

            for (const popup of document.querySelectorAll('.beatmaps-popup')) {
                if (!reactFiber(popup)) continue;

                const list = reactProp(popup, 'parent', 8).closest?.('.page-extra__beatmapsets');
                const guest = list != null && isGuestList(list);

                for (const item of popup.querySelectorAll('.beatmaps-popup-item')) {
                    marks.push([item, guest && ownsBeatmap(reactProp(item, 'beatmap', 3), owner)]);
                }
            }

            ensureStyle();
            for (const [element, on] of marks) element.classList.toggle('kai-gd', on);
            credits.want(unclear);
            if (heading?.dataset.kaiGuest) {
                heading.removeAttribute('title');
                delete heading.dataset.kaiGuest;
            }
        } catch (trouble) {
            if (!heading) throw trouble;
            heading.title = words().guestMissing(trouble.message ?? String(trouble));
            heading.dataset.kaiGuest = '1';
        }
    }

    function unmarkGuest() {
        credits.want([]);
        for (const element of document.querySelectorAll('.kai-gd')) element.classList.remove('kai-gd');
    }

    const panelSets = new WeakMap();

    const FIRST_YEAR = 2007;

    const YEAR_DATES = [
        ['ranked', 'yearsRanked', 'yearsRankedTip'],
        ['submitted', 'yearsSubmitted', 'yearsSubmittedTip'],
        ['updated', 'yearsUpdated', 'yearsUpdatedTip'],
    ];

    const RANKED_STATUSES = ['ranked', 'approved', 'qualified', 'loved'];

    function yearDate(set, kind) {
        if (kind === 'submitted') return set.submitted_date;
        if (RANKED_STATUSES.includes(set.status)) return set.ranked_date;

        return kind === 'updated' ? set.last_updated : null;
    }

    const YEARS_SECTION = '[data-page-id="beatmaps"] > .page-extra';

    const yearsDash = () => (japanese() ? '〜' : '–');

    let yearDates = [];

    const LIST_ORDER = {
        rankedBeatmapsets: 'ranked_date',
        lovedBeatmapsets: 'ranked_date',
        guestBeatmapsets: 'ranked_date',
        nominatedBeatmapsets: 'ranked_date',
        pendingBeatmapsets: 'last_updated',
        graveyardBeatmapsets: 'last_updated',
    };

    function yearListOrder(list) {
        return list.closest('.kai-guest') ? 'last_updated' : LIST_ORDER[listSection(list)];
    }

    function yearNeedsRanked() {
        return yearDates.includes('ranked') && (yearDates.length === 1 || options().yearFilter.match === 'all');
    }

    function yearRange() {
        const { from, to } = options().yearFilter;
        const now = new Date().getFullYear();

        return [from, to].map((year) => (year === 'now' ? now : year)).sort((a, b) => a - b);
    }

    function yearCondition() {
        const { match } = options().yearFilter;
        const [first, last] = yearRange();
        const kinds = YEAR_DATES.filter(([kind]) => yearDates.includes(kind)).map(([, label]) => words()[label]);

        return `${first === last ? first : `${first}${yearsDash()}${last}`} ${kinds.join(match === 'all' ? ' and ' : ' or ')}`;
    }

    function yearMatcher() {
        const { match } = options().yearFilter;

        if (!options().years || yearDates.length === 0) return null;

        const [first, last] = yearRange();

        const inside = (set) => (kind) => {
            const date = yearDate(set, kind);
            const year = date ? new Date(date).getFullYear() : NaN;

            return year >= first && year <= last;
        };

        return (set) => (match === 'all' ? yearDates.every(inside(set)) : yearDates.some(inside(set)));
    }

    function paintYearCount(list, count, shown, oldest) {
        const before = list.previousElementSibling;
        const title = before?.matches('.title') ? before : before?.querySelector('.title');
        let mark = title?.querySelector('.kai-years-count');

        if (!title) return;

        const order = yearListOrder(list);

        if (count == null || (order === 'last_updated' && yearNeedsRanked())) {
            mark?.remove();
            return;
        }

        const total = title.querySelector('.title__count')?.textContent ?? '';
        const more = total.includes('+') || Number(total.replace(/\D/g, '')) > shown;
        const reached = oldest?.[order] ? new Date(oldest[order]).getFullYear() : Infinity;
        const partial = more && reached >= yearRange()[0];
        const content = `${yearCondition()}: ${page.defaultNumberFormatter.format(count)}${partial ? '+' : ''}`;

        if (!mark) {
            mark = Object.assign(document.createElement('span'), { className: 'kai-years-count' });
            title.append(mark);
        }

        if (mark.textContent === content) return;

        mark.textContent = content;
        if (partial) mark.title = words().yearsPartial;
        else mark.removeAttribute('title');
    }

    let yearsTrouble = null;

    function markYears() {
        const matches = yearMatcher();
        const label = document.querySelector('.kai-years__label');
        let trouble = null;

        if (matches) ensureStyle();

        for (const list of document.querySelectorAll(`${YEARS_SECTION} .page-extra__beatmapsets`)) {
            const panels = list.querySelectorAll('.beatmapset-panel');
            let oldest = null;
            let count = 0;

            for (const panel of panels) {
                let on = false;

                try {
                    const set = panelSets.get(panel) ?? (matches && reactFiber(panel) ? reactProp(panel, 'beatmapset', 8) : null);
                    on = Boolean(matches && set && matches(set));
                    if (set) oldest = set;
                    if (on) count++;
                } catch (error) {
                    trouble = error.message ?? String(error);
                }

                if (panel.hasAttribute('data-kai-year') !== on) panel.toggleAttribute('data-kai-year', on);
            }

            paintYearCount(list, matches && oldest ? count : null, panels.length, oldest);
        }

        if (trouble && trouble !== yearsTrouble) console.error('[osu! Kai]', words().yearsMissing(trouble));
        yearsTrouble = trouble;

        if (!label) return;
        if (trouble) label.title = words().yearsMissing(trouble);
        else if (label.title) label.removeAttribute('title');
    }

    function yearSelect(key, label) {
        const w = words();
        const wrap = Object.assign(document.createElement('span'), { className: 'kai-years__select' });
        const select = document.createElement('select');
        const now = new Date().getFullYear();

        select.setAttribute('aria-label', label);
        select.append(new Option(w.thisYear, 'now'));
        for (let year = now - 1; year >= FIRST_YEAR; year--) select.append(new Option(String(year), String(year)));

        const chosen = options().yearFilter[key];
        select.value = chosen === now ? 'now' : String(chosen);

        select.addEventListener('change', () => {
            setYearFilter({ [key]: select.value === 'now' ? 'now' : Number(select.value) });
        });

        wrap.append(select, Object.assign(document.createElement('span'), { className: 'fas fa-chevron-down' }));
        return wrap;
    }

    function setYearFilter(change) {
        setOption('yearFilter', { ...options().yearFilter, ...change });
        markYears();
    }

    function yearsRow() {
        const w = words();
        const make = (tag, className, props = {}) => Object.assign(document.createElement(tag), { className, ...props });

        const row = make('div', 'kai-years');
        const range = make('div', 'kai-years__group');
        const kinds = make('div', 'kai-years__group');
        const match = make('div', 'kai-years__match kai-years__group');

        range.append(
            make('span', 'kai-years__label', { textContent: w.years }),
            yearSelect('from', w.yearsFrom), yearsDash(), yearSelect('to', w.yearsTo),
        );

        kinds.setAttribute('role', 'group');
        kinds.setAttribute('aria-label', w.yearsDates);
        match.setAttribute('role', 'group');
        match.setAttribute('aria-label', w.yearsMatch);

        const paint = () => {
            const filter = options().yearFilter;

            for (const button of kinds.children) {
                const on = yearDates.includes(button.dataset.kind);
                button.setAttribute('aria-checked', String(on));
                button.firstElementChild.className = on ? 'fas fa-check-square' : 'far fa-square';
            }

            for (const button of match.children) button.setAttribute('aria-pressed', String(button.dataset.match === filter.match));
            match.hidden = yearDates.length < 2;
        };

        for (const [kind, label, tip] of YEAR_DATES) {
            const button = make('button', 'kai-scope__item', { type: 'button', title: w[tip] });
            button.setAttribute('role', 'checkbox');
            button.dataset.kind = kind;
            button.append(make('span', 'far fa-square'), w[label]);
            button.addEventListener('click', () => {
                yearDates = yearDates.includes(kind) ? yearDates.filter((other) => other !== kind) : [...yearDates, kind];
                markYears();
                paint();
            });
            kinds.append(button);
        }

        for (const [value, label, tip] of [['any', 'or', w.yearsAnyTip], ['all', 'and', w.yearsAllTip]]) {
            const button = make('button', 'kai-scope__item', { type: 'button', title: tip, textContent: label });
            button.dataset.match = value;
            button.addEventListener('click', () => {
                setYearFilter({ match: value });
                paint();
            });
            match.append(button);
        }

        paint();
        row.append(range, kinds, match);
        return row;
    }

    function placeYears() {
        if (!options().years) return;

        const section = document.querySelector(YEARS_SECTION);

        if (!section?.firstElementChild || section.querySelector(':scope > .kai-years')) return;

        ensureStyle();
        section.firstElementChild.after(yearsRow());
    }

    function removeYears() {
        for (const element of document.querySelectorAll('.kai-years, .kai-years-count')) element.remove();
        for (const panel of document.querySelectorAll('[data-kai-year]')) panel.removeAttribute('data-kai-year');
    }

    const guestMore = (() => {
        const PREFIX = 'kai-guest';

        const INITIAL = 6;

        const PER_EXPANSION = 50;

        const SANITY_TOTAL = 5000;

        const DOTS_LIMIT = 12;

        const SECTIONS = [
            { id: 'pending', titleKey: 'guestPending', states: ['pending', 'wip'] },
            { id: 'graveyard', titleKey: 'guestGraveyard', states: ['graveyard'] },
        ];

        const POPUP_SHOW_DELAY = 100;

        const POPUP_HIDE_DELAY = 500;

        const MODES = ['osu', 'taiko', 'fruits', 'mania'];

        const locale = () => (japanese() ? 'ja-JP' : 'en-GB');

        let profileId = null;
        let sections = null;

        let visit = 0;

        async function search(state, cursor, userId) {
            const params = new URLSearchParams({
                q: `creator=${userId}`,
                s: state,
                sort: 'updated_desc',
                nsfw: 'true',
            });

            if (cursor) params.set('cursor_string', cursor);

            const response = await fetch(`/beatmapsets/search?${params}`, {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'same-origin',
            });

            if (!response.ok) throw new Error(`search answered ${response.status}`);

            return response.json();
        }

        function honoured(json) {
            return json?.search?.sort === 'updated_desc' && (json.total ?? 0) < SANITY_TOTAL;
        }

        function keep(sets, states, userId) {
            return (sets ?? []).filter((set) =>
                set.user_id !== userId
                && states.includes(set.status));
        }

        async function readMore(section) {
            const left = () => section.visit !== visit;

            if (left()) {
                section.abandoned = true;
                section.streams.forEach((s) => { s.done = true; });
                return;
            }

            const unfinished = section.streams.filter((s) => !s.done);
            if (unfinished.length === 0) return;

            const answers = await Promise.all(unfinished.map(async (stream) => {
                try {
                    const json = await search(stream.state, stream.cursor, section.userId);

                    if (!honoured(json)) return { stream, refused: true };

                    stream.cursor = json.cursor_string ?? null;
                    stream.done = !stream.cursor;

                    return { stream, sets: keep(json.beatmapsets, section.states, section.userId) };
                } catch (error) {
                    console.warn('[osu! Kai]', stream.state, error);
                    stream.done = true;
                    section.failed = true;
                    return { stream, sets: [] };
                }
            }));

            if (left()) {
                section.abandoned = true;
                section.streams.forEach((s) => { s.done = true; });
                return;
            }

            if (answers.some((a) => a.refused)) {
                section.refused = true;
                section.streams.forEach((s) => { s.done = true; });
                return;
            }

            for (const answer of answers) section.sets.push(...answer.sets);

            const seen = new Set();
            section.sets = section.sets
                .filter((set) => !seen.has(set.id) && seen.add(set.id))
                .sort((a, b) => Date.parse(b.last_updated ?? 0) - Date.parse(a.last_updated ?? 0));
        }

        const DIFFICULTY_STOPS = [
            [0.1, '#4290FB'], [1.25, '#4FC0FF'], [2, '#4FFFD5'], [2.5, '#7CFF4F'], [3.3, '#F6F05C'],
            [4.2, '#FF8068'], [4.9, '#FF4E6F'], [5.8, '#C645B8'], [6.7, '#6563DE'], [7.7, '#18158E'], [9, '#000000'],
        ];

        const DIFFICULTY_TEXT_STOPS = [
            [9, '#F6F05C'], [9.9, '#FF8068'], [10.6, '#FF4E6F'], [11.5, '#C645B8'], [12.4, '#6563DE'],
        ];

        const GAMMA = 2.2;

        function channels(hex) {
            return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
        }

        function difficultyColour(rating) {
            if (!(rating >= 0.1)) return '#AAAAAA';
            if (rating >= 9) return '#000000';
            return spectrum(DIFFICULTY_STOPS, rating);
        }

        function difficultyTextColour(rating) {
            if (!(rating >= 6.5)) return '#000000';
            if (rating < 9) return '#F6F05C';
            return spectrum(DIFFICULTY_TEXT_STOPS, rating);
        }

        function spectrum(stops, value) {
            const rating = Math.min(Math.max(value, stops[0][0]), stops[stops.length - 1][0]);

            let index = 0;
            while (index < stops.length - 2 && rating > stops[index + 1][0]) index++;

            const [low, from] = stops[index];
            const [high, to] = stops[index + 1];
            const t = (rating - low) / (high - low);

            const mixed = channels(from).map((a, i) => {
                const b = channels(to)[i];
                const value = Math.pow(Math.pow(a, GAMMA) + t * (Math.pow(b, GAMMA) - Math.pow(a, GAMMA)), 1 / GAMMA);
                return Math.max(0, Math.min(255, Math.round(value)));
            });

            return `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
        }

        function element(tag, className, text) {
            const node = document.createElement(tag);
            if (className) node.className = className;
            if (text != null) node.textContent = text;
            return node;
        }

        function owns(beatmap) {
            return ownsBeatmap(beatmap, profileId);
        }

        function markOwner(node, beatmap) {
            kaiBeatmaps.set(node, beatmap);
            node.dataset.kaiBeatmap = beatmap.id;
            if (options().guest && owns(beatmap)) node.classList.add('kai-gd');
        }

        function statsItem(kind, icon, text) {
            const item = element('div', `beatmapset-panel__stats-item beatmapset-panel__stats-item--${kind}`);
            const wrap = element('span', 'beatmapset-panel__stats-item-icon');
            wrap.append(element('i', `fa-fw ${icon}`));
            item.append(wrap, element('span', null, text));
            return item;
        }

        function beatmapsIn(set, mode) {
            return (set.beatmaps ?? []).filter((b) => b.mode === mode).sort((a, b) =>
                Number(b.convert ?? false) - Number(a.convert ?? false)
                || (mode === 'mania' ? (a.cs ?? 0) - (b.cs ?? 0) : 0)
                || (a.difficulty_rating ?? 0) - (b.difficulty_rating ?? 0));
        }

        function dots(set) {
            const compact = (set.beatmaps ?? []).length > DOTS_LIMIT;
            const holder = element('div', 'beatmapset-panel__extra-item beatmapset-panel__extra-item--dots');

            for (const mode of MODES) {
                const inMode = beatmapsIn(set, mode);

                if (inMode.length === 0) continue;

                const icon = element('div', 'beatmapset-panel__beatmap-icon');
                icon.append(element('i', `fal fa-extra-mode-${mode}`));
                holder.append(icon);

                if (compact) {
                    holder.append(element('div', 'beatmapset-panel__beatmap-count', String(inMode.length)));
                    continue;
                }

                for (const beatmap of inMode) {
                    const dot = element('div', 'beatmapset-panel__beatmap-dot');
                    dot.style.setProperty('--bg', difficultyColour(beatmap.difficulty_rating ?? 0));
                    markOwner(dot, beatmap);
                    holder.append(dot);
                }
            }

            return holder;
        }

        let popup = null;
        let popupPanel = null;
        let popupTimer = null;

        function portal() {
            return document.querySelector('.js-portal') ?? document.body;
        }

        function cardSize() {
            return preference('beatmapset_card_size');
        }

        function popupItem(beatmap) {
            const item = element('a', 'beatmaps-popup-item');
            item.href = `/beatmaps/${beatmap.id}`;
            markOwner(item, beatmap);

            const row = element('div', 'beatmap-list-item');

            const iconCol = element('div', 'beatmap-list-item__col beatmap-list-item__col--icon');
            iconCol.append(element('span', `fal fa-extra-mode-${beatmap.mode}`));

            const badgeCol = element('div', 'beatmap-list-item__col');
            const badge = element('div', 'difficulty-badge');
            const rating = beatmap.difficulty_rating ?? 0;
            badge.style.setProperty('--bg', difficultyColour(rating));
            badge.style.color = difficultyTextColour(rating);

            const star = element('span', 'difficulty-badge__icon');
            star.append(element('span', 'fas fa-star'));
            badge.append(star, element('span', 'difficulty-badge__rating', formatStars(rating)));
            badgeCol.append(badge);

            const mainCol = element('div', 'beatmap-list-item__col beatmap-list-item__col--main');
            const version = element('div', 'beatmap-list-item__version u-ellipsis-overflow', `${beatmap.version ?? ''} `);
            version.append(element('span', 'beatmap-list-item__mapper'));
            mainCol.append(version);

            row.append(iconCol, badgeCol, mainCol);
            item.append(row);

            return item;
        }

        function buildPopup(set) {
            const node = element('div', `beatmaps-popup beatmaps-popup--size-${cardSize()} ${PREFIX}__popup`);
            const content = element('div', 'beatmaps-popup__content');

            for (const mode of MODES) {
                const inMode = beatmapsIn(set, mode);

                if (inMode.length === 0) continue;

                const group = element('div', 'beatmaps-popup__group');
                for (const beatmap of inMode) group.append(popupItem(beatmap));
                content.append(group);
            }

            node.append(content);

            return node;
        }

        function showPopupSoon(root, set) {
            clearTimeout(popupTimer);

            if (popupPanel === root) return;

            popupTimer = setTimeout(() => {
                if (root.isConnected) showPopup(root, set);
            }, POPUP_SHOW_DELAY);
        }

        function hidePopupSoon() {
            clearTimeout(popupTimer);
            popupTimer = setTimeout(hidePopup, POPUP_HIDE_DELAY);
        }

        function hidePopup() {
            clearTimeout(popupTimer);

            if (popupPanel) popupPanel.classList.remove('beatmapset-panel--beatmaps-popup-visible');
            if (popup) popup.remove();

            popup = null;
            popupPanel = null;
        }

        function sweepPopups() {
            for (const node of document.querySelectorAll(`.${PREFIX}__popup`)) {
                if (node !== popup) node.remove();
            }

            for (const panel of document.querySelectorAll(`.${PREFIX}__panel.beatmapset-panel--beatmaps-popup-visible`)) {
                if (panel !== popupPanel) panel.classList.remove('beatmapset-panel--beatmaps-popup-visible');
            }
        }

        function showPopup(root, set) {
            hidePopup();

            const box = root.getBoundingClientRect();

            popup = buildPopup(set);
            popup.style.opacity = '0';
            popup.style.transitionDuration = '150ms';
            popup.style.width = `${box.width}px`;
            popup.style.setProperty('--panel-height', `${box.height}px`);

            popup.style.left = '0px';
            popup.style.top = '0px';

            portal().append(popup);

            const landed = popup.getBoundingClientRect();
            popup.style.left = `${box.left - landed.left}px`;
            popup.style.top = `${box.bottom - landed.top}px`;

            popup.addEventListener('mouseenter', () => clearTimeout(popupTimer));

            popup.addEventListener('mouseleave', (e) => {
                if (root.contains(e.relatedTarget)) hidePopupSoon();
                else hidePopup();
            });

            popupPanel = root;
            root.classList.add('beatmapset-panel--beatmaps-popup-visible');

            requestAnimationFrame(() => {
                if (popup) popup.style.opacity = '1';
            });
        }

        function cover(set, size) {
            const node = element('div', 'beatmapset-cover beatmapset-cover--full');

            node.style.setProperty('--bg-default', `var(--bg-default-${(set.id ?? 0) % 6})`);

            const visible = (!set.nsfw || preference('beatmapset_show_nsfw'))
                && (!set.anime_cover || preference('beatmapset_show_anime_cover'));
            const normal = set.covers?.[size];
            const retina = set.covers?.[`${size}@2x`];

            if (!visible || normal?.endsWith('?0')) return node;

            if (normal) node.style.setProperty('--bg', `url("${normal}")`);
            if (retina) node.style.setProperty('--bg-2x', `url("${retina}")`);

            return node;
        }

        function href(set) {
            const mine = (set.beatmaps ?? [])
                .filter((b) => owns(b))
                .sort((a, b) => (a.difficulty_rating ?? 0) - (b.difficulty_rating ?? 0))[0];

            return mine ? `/beatmapsets/${set.id}#${mine.mode}/${mine.id}` : `/beatmapsets/${set.id}`;
        }

        function number(value) {
            return page.defaultNumberFormatter.format(value ?? 0);
        }

        function beatmapsetBadge(set, type) {
            let url = null;

            switch (type) {
                case 'featured_artist':
                    if (set.track_id == null) return null;
                    url = `/beatmaps/artists/tracks/${set.track_id}`;
                    break;

                case 'nsfw':
                    if (!set.nsfw) return null;
                    break;

                case 'spotlight':
                    if (!set.spotlight) return null;
                    url = '/wiki/Beatmap_Spotlights';
                    break;
            }

            const mark = element(url == null ? 'span' : 'a', `beatmapset-badge beatmapset-badge--${type}`, osuText(`beatmapsets.${type}_badge.label`));
            if (url != null) mark.href = url;

            return mark;
        }

        function panel(set) {
            const link = href(set);
            const hyped = set.hype != null;
            const audible = !set.nsfw || preference('beatmapset_show_nsfw');

            const root = element('div', `beatmapset-panel beatmapset-panel--size-${cardSize()}${hyped ? ' beatmapset-panel--with-hype-counts' : ''}${audible ? ' js-audio--player' : ''} ${PREFIX}__panel`);
            panelSets.set(root, set);
            if (set.preview_url) root.dataset.audioUrl = set.preview_url;

            const covers = element('a', 'beatmapset-panel__cover-container');
            covers.href = link;

            for (const [col, size] of [['play', 'list'], ['info', 'card']]) {
                const column = element('div', `beatmapset-panel__cover-col beatmapset-panel__cover-col--${col}`);
                column.append(cover(set, size));
                covers.append(column);
            }

            const content = element('div', 'beatmapset-panel__content');

            const play = element('div', 'beatmapset-panel__play-container');
            if (audible) {
                const playButton = element('button', 'beatmapset-panel__play js-audio--play');
                playButton.type = 'button';
                playButton.append(element('span', 'play-button'));
                play.append(playButton);
            }

            const info = element('div', 'beatmapset-panel__info');

            const original = preference('beatmapset_title_show_original');

            for (const [kind, text, marks] of [
                ['title', original ? (set.title_unicode || set.title) : (set.title || set.title_unicode), ['nsfw', 'spotlight']],
                ['artist', osuText('beatmapsets.show.details.by_artist', {
                    artist: original ? (set.artist_unicode || set.artist) : (set.artist || set.artist_unicode),
                }), ['featured_artist']],
            ]) {
                const row = element('div', `beatmapset-panel__info-row beatmapset-panel__info-row--${kind}`);
                const anchor = element('a', 'beatmapset-panel__main-link u-ellipsis-overflow', text ?? '');
                anchor.href = link;

                const badges = element('div', 'beatmapset-panel__badge-container');

                for (const type of marks) {
                    const mark = beatmapsetBadge(set, type);
                    if (mark != null) badges.append(mark);
                }

                row.append(anchor, badges);
                info.append(row);
            }

            const source = element('div', 'beatmapset-panel__info-row beatmapset-panel__info-row--source');
            source.append(element('div', 'u-ellipsis-overflow', set.source || ''));
            info.append(source);

            const mapper = element('div', 'beatmapset-panel__info-row beatmapset-panel__info-row--mapper');
            const mapperWrap = element('div', 'u-ellipsis-overflow');
            const [mapperBefore, mapperAfter = ''] = osuText('beatmapsets.show.details.mapped_by').split(':mapper');
            const mapperLink = element('a', 'js-usercard beatmapset-panel__mapper-link u-hover', set.creator ?? '');
            mapperLink.href = `/users/${set.user_id}`;
            mapperLink.dataset.userId = String(set.user_id);
            mapperWrap.append(mapperBefore, mapperLink, mapperAfter);
            mapper.append(mapperWrap);
            info.append(mapper);

            const stats = element('div', 'beatmapset-panel__info-row beatmapset-panel__info-row--stats');

            if (hyped) {
                stats.append(statsItem('hype', 'fas fa-bullhorn', number(set.hype?.current)));
                stats.append(statsItem('nominations', 'fas fa-thumbs-up', number(set.nominations_summary?.current)));
            }

            stats.append(statsItem('play-count', 'fas fa-play-circle', number(set.play_count)));
            stats.append(statsItem('favourite-count', 'far fa-heart', number(set.favourite_count)));

            const dated = element('div', 'beatmapset-panel__stats-item beatmapset-panel__stats-item--date');
            const dateIcon = element('span', 'beatmapset-panel__stats-item-icon');
            dateIcon.append(element('i', 'fa-fw fas fa-check-circle'));
            const time = element('time', 'js-tooltip-time', dateText(set.last_updated));
            if (set.last_updated) time.dateTime = set.last_updated;
            dated.append(dateIcon, time);
            stats.append(dated);

            info.append(stats);

            const extra = element('a', 'beatmapset-panel__info-row beatmapset-panel__info-row--extra');
            extra.href = link;

            const badgeItem = element('div', 'beatmapset-panel__extra-item');
            const badge = element('div', 'beatmapset-status beatmapset-status--panel', osuText(`beatmapsets.show.status.${set.status}`));
            badge.style.setProperty('--bg-hsl', `var(--beatmapset-${set.status}-bg-hsl)`);
            badge.style.setProperty('--colour', `var(--beatmapset-${set.status}-colour)`);
            badgeItem.append(badge);

            extra.append(badgeItem, dots(set));
            info.append(extra);

            extra.addEventListener('mouseenter', () => showPopupSoon(root, set));
            extra.addEventListener('mouseleave', hidePopupSoon);

            root.addEventListener('mouseleave', (e) => {
                if (popup && popup.contains(e.relatedTarget)) return;
                hidePopup();
            });

            const menuContainer = element('div', 'beatmapset-panel__menu-container');
            const menu = element('div', 'beatmapset-panel__menu');
            const disabled = set.availability?.download_disabled;
            const download = element(disabled ? 'span' : 'a', `beatmapset-panel__menu-item${disabled ? ' beatmapset-panel__menu-item--disabled' : ''}`);
            if (disabled) download.title = osuText('beatmapsets.availability.disabled');
            else download.href = `/beatmapsets/${set.id}/download`;
            download.append(element('span', 'fas fa-file-download'));
            menu.append(download);
            menuContainer.append(menu);

            content.append(play, info, menuContainer);
            root.append(covers, content);

            return root;
        }

        function dateText(value) {
            if (!value) return '';
            const parsed = new Date(value);
            if (Number.isNaN(parsed.getTime())) return '';

            return parsed.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
        }

        function showMoreButton(section) {
            const button = element('button', `show-more-link show-more-link--profile-page ${PREFIX}__more`);
            button.type = 'button';
            button.disabled = section.loading;

            const spinner = element('span', 'show-more-link__spinner');
            spinner.append(element('span', 'la-ball-clip-rotate'));

            const label = element('span', 'show-more-link__label');

            for (const side of ['left', 'right']) {
                const icon = element('span', `show-more-link__label-icon show-more-link__label-icon--${side}`);
                icon.append(element('span', 'fas fa-angle-down'));

                if (side === 'left') {
                    label.append(icon, element('span', 'show-more-link__label-text', section.loading ? words().loading : osuText('common.buttons.show_more')));
                } else {
                    label.append(icon);
                }
            }

            button.append(spinner, label);
            button.addEventListener('click', () => expand(section));

            return button;
        }

        function foldedByExpertPlus(section) {
            return section.view.title.hasAttribute('data-oep-subsection-collapse');
        }

        function syncFold(section) {
            const { block, title } = section.view;
            const theirs = foldedByExpertPlus(section);

            if (theirs) section.folded = false;
            block.classList.toggle(`${PREFIX}__section--folded`, section.folded);

            if (theirs) {
                for (const name of ['role', 'tabindex', 'aria-expanded']) title.removeAttribute(name);
            } else {
                title.setAttribute('role', 'button');
                title.setAttribute('tabindex', '0');
                title.setAttribute('aria-expanded', String(!section.folded));
            }
        }

        function frame(section) {
            const block = element('div', `${PREFIX}__section`);
            const title = element('h3', 'title title--page-extra-small', words()[section.titleKey]);
            const count = element('span', 'title__count');

            const toggle = () => {
                if (foldedByExpertPlus(section)) return;
                section.folded = !section.folded;
                syncFold(section);
            };

            title.append(count);
            title.addEventListener('click', toggle);
            title.addEventListener('keydown', (event) => {
                if (event.target !== title || (event.key !== 'Enter' && event.key !== ' ')) return;
                event.preventDefault();
                toggle();
            });

            block.append(title);

            return { block, title, count };
        }

        function draw(section) {
            section.view ??= frame(section);

            const { block, title, count } = section.view;
            const whole = section.streams.every((s) => s.done);
            const list = element('div', 'page-extra__beatmapsets js-audio--group');

            count.textContent = whole ? String(section.sets.length) : `${section.sets.length}+`;
            for (const set of section.sets.slice(0, section.shown)) list.append(panel(set));
            block.replaceChildren(title, list);

            if (section.sets.length > section.shown || section.streams.some((s) => !s.done)) {
                block.append(showMoreButton(section));
            }

            syncFold(section);

            return block;
        }

        async function expand(section) {
            section.shown += PER_EXPANSION;
            section.loading = true;
            hidePopup();
            draw(section);

            while (section.sets.length < section.shown && section.streams.some((s) => !s.done)) {
                await readMore(section);
            }

            section.loading = false;
            hidePopup();
            draw(section);
            if (section.refused) render();
        }

        function before(anchor) {
            const nominated = [...anchor.querySelectorAll('.page-extra__beatmapsets')]
                .find((list) => listSection(list) === 'nominatedBeatmapsets');

            return nominated?.previousElementSibling ?? null;
        }

        function render() {
            hidePopup();

            if (!sections) return;

            const anchor = document.querySelector('.page-extra__beatmapsets')?.closest('.page-extra');
            if (!anchor) return;

            ensureStyle();

            const existing = anchor.querySelector(`.${PREFIX}`);
            const host = existing ?? element('div', PREFIX);
            host.textContent = '';

            const drawn = sections.filter((section) => section.sets.length > 0);

            for (const section of drawn) host.append(draw(section));

            if (sections.some((s) => s.refused)) {
                host.append(element('div', `${PREFIX}__notice`, words().guestSignedOut));
            } else if (drawn.length === 0) {
                if (existing) existing.remove();
                return;
            }

            const nominated = before(anchor);

            if (nominated) nominated.parentElement.insertBefore(host, nominated);
            else anchor.append(host);
        }

        const CHART_COLOUR = { pending: 'hsl(var(--hsl-blue-1))', graveyard: 'hsl(var(--hsl-pink-2))' };

        const SVG_NS = 'http://www.w3.org/2000/svg';

        const DONUT = { size: 200, inner: 50, outer: 100, corner: 5, pad: 0.02 };

        const TAU = 2 * Math.PI;

        // Donut chart arcs ported from d3-shape 3.2.0 and d3-path 3.1.0 (ISC, Mike Bostock): https://github.com/d3/d3-shape
        function pieAngles(values, padAngle) {
            const n = values.length;
            const sum = values.reduce((total, v) => (v > 0 ? total + v : total), 0);
            const pad = Math.min(TAU / n, padAngle);
            const k = sum ? (TAU - n * pad) / sum : 0;

            let a0 = 0;

            return values.map((v) => {
                const a1 = a0 + (v > 0 ? v * k : 0) + pad;
                const angles = { start: a0, end: a1, pad };
                a0 = a1;
                return angles;
            });
        }

        function svgPath() {
            const EPSILON = 1e-6;
            const round = (n) => Math.round(n * 1000) / 1000;

            let text = '';
            let x0 = null;
            let y0 = null;
            let x1 = null;
            let y1 = null;

            return {
                moveTo(x, y) {
                    x0 = x1 = x;
                    y0 = y1 = y;
                    text += `M${round(x)},${round(y)}`;
                },
                lineTo(x, y) {
                    x1 = x;
                    y1 = y;
                    text += `L${round(x)},${round(y)}`;
                },
                arc(x, y, r, a0, a1, ccw) {
                    const dx = r * Math.cos(a0);
                    const dy = r * Math.sin(a0);
                    const sx = x + dx;
                    const sy = y + dy;
                    const cw = ccw ? 0 : 1;
                    let da = ccw ? a0 - a1 : a1 - a0;

                    if (x1 === null) text += `M${round(sx)},${round(sy)}`;
                    else if (Math.abs(x1 - sx) > EPSILON || Math.abs(y1 - sy) > EPSILON) text += `L${round(sx)},${round(sy)}`;

                    if (!r) return;

                    if (da < 0) da = da % TAU + TAU;

                    if (da > TAU - EPSILON) {
                        x1 = sx;
                        y1 = sy;
                        text += `A${round(r)},${round(r)},0,1,${cw},${round(x - dx)},${round(y - dy)}`
                            + `A${round(r)},${round(r)},0,1,${cw},${round(sx)},${round(sy)}`;
                    } else if (da > EPSILON) {
                        x1 = x + r * Math.cos(a1);
                        y1 = y + r * Math.sin(a1);
                        text += `A${round(r)},${round(r)},0,${+(da >= Math.PI)},${cw},${round(x1)},${round(y1)}`;
                    }
                },
                closePath() {
                    if (x1 !== null) {
                        x1 = x0;
                        y1 = y0;
                        text += 'Z';
                    }
                },
                toString: () => text,
            };
        }

        function intersect(x0, y0, x1, y1, x2, y2, x3, y3) {
            const x10 = x1 - x0;
            const y10 = y1 - y0;
            const x32 = x3 - x2;
            const y32 = y3 - y2;
            let t = y32 * x10 - x32 * y10;

            if (t * t < 1e-12) return null;

            t = (x32 * (y0 - y2) - y32 * (x0 - x2)) / t;

            return [x0 + t * x10, y0 + t * y10];
        }

        function cornerTangents(x0, y0, x1, y1, r1, rc, cw) {
            const x01 = x0 - x1;
            const y01 = y0 - y1;
            const lo = (cw ? rc : -rc) / Math.sqrt(x01 * x01 + y01 * y01);
            const ox = lo * y01;
            const oy = -lo * x01;
            const x11 = x0 + ox;
            const y11 = y0 + oy;
            const x10 = x1 + ox;
            const y10 = y1 + oy;
            const x00 = (x11 + x10) / 2;
            const y00 = (y11 + y10) / 2;
            const dx = x10 - x11;
            const dy = y10 - y11;
            const d2 = dx * dx + dy * dy;
            const r = r1 - rc;
            const D = x11 * y10 - x10 * y11;
            const d = (dy < 0 ? -1 : 1) * Math.sqrt(Math.max(0, r * r * d2 - D * D));

            let cx = (D * dy - dx * d) / d2;
            let cy = (-D * dx - dy * d) / d2;
            const cx1 = (D * dy + dx * d) / d2;
            const cy1 = (-D * dx + dy * d) / d2;

            if ((cx - x00) ** 2 + (cy - y00) ** 2 > (cx1 - x00) ** 2 + (cy1 - y00) ** 2) {
                cx = cx1;
                cy = cy1;
            }

            return { cx, cy, x01: -ox, y01: -oy, x11: cx * (r1 / r - 1), y11: cy * (r1 / r - 1) };
        }

        function arcPath(angles) {
            const { start, end, pad } = angles;
            const EPSILON = 1e-12;
            const r0 = DONUT.inner;
            const r1 = DONUT.outer;
            const a0 = start - Math.PI / 2;
            const a1 = end - Math.PI / 2;
            const da = Math.abs(a1 - a0);
            const cw = a1 > a0;
            const path = svgPath();

            if (da > TAU - EPSILON) {
                path.moveTo(r1 * Math.cos(a0), r1 * Math.sin(a0));
                path.arc(0, 0, r1, a0, a1, !cw);
                path.moveTo(r0 * Math.cos(a1), r0 * Math.sin(a1));
                path.arc(0, 0, r0, a1, a0, cw);
                path.closePath();
                return String(path);
            }

            let a01 = a0;
            let a11 = a1;
            let a00 = a0;
            let a10 = a1;
            let da0 = da;
            let da1 = da;
            const ap = pad / 2;
            const rp = ap > EPSILON ? Math.sqrt(r0 * r0 + r1 * r1) : 0;
            const rc = Math.min(Math.abs(r1 - r0) / 2, DONUT.corner);
            let rc0 = rc;
            let rc1 = rc;

            if (rp > EPSILON) {
                let p0 = Math.asin(rp / r0 * Math.sin(ap));
                let p1 = Math.asin(rp / r1 * Math.sin(ap));

                if ((da0 -= p0 * 2) > EPSILON) {
                    p0 *= cw ? 1 : -1;
                    a00 += p0;
                    a10 -= p0;
                } else {
                    da0 = 0;
                    a00 = a10 = (a0 + a1) / 2;
                }

                if ((da1 -= p1 * 2) > EPSILON) {
                    p1 *= cw ? 1 : -1;
                    a01 += p1;
                    a11 -= p1;
                } else {
                    da1 = 0;
                    a01 = a11 = (a0 + a1) / 2;
                }
            }

            const x01 = r1 * Math.cos(a01);
            const y01 = r1 * Math.sin(a01);
            const x10 = r0 * Math.cos(a10);
            const y10 = r0 * Math.sin(a10);
            const x11 = r1 * Math.cos(a11);
            const y11 = r1 * Math.sin(a11);
            const x00 = r0 * Math.cos(a00);
            const y00 = r0 * Math.sin(a00);

            if (rc > EPSILON && da < Math.PI) {
                const oc = intersect(x01, y01, x00, y00, x11, y11, x10, y10);

                if (oc) {
                    const ax = x01 - oc[0];
                    const ay = y01 - oc[1];
                    const bx = x11 - oc[0];
                    const by = y11 - oc[1];
                    const kc = 1 / Math.sin(Math.acos((ax * bx + ay * by) / (Math.sqrt(ax * ax + ay * ay) * Math.sqrt(bx * bx + by * by))) / 2);
                    const lc = Math.sqrt(oc[0] * oc[0] + oc[1] * oc[1]);
                    rc0 = Math.min(rc, (r0 - lc) / (kc - 1));
                    rc1 = Math.min(rc, (r1 - lc) / (kc + 1));
                } else {
                    rc0 = rc1 = 0;
                }
            }

            if (!(da1 > EPSILON)) {
                path.moveTo(x01, y01);
            } else if (rc1 > EPSILON) {
                const t0 = cornerTangents(x00, y00, x01, y01, r1, rc1, cw);
                const t1 = cornerTangents(x11, y11, x10, y10, r1, rc1, cw);

                path.moveTo(t0.cx + t0.x01, t0.cy + t0.y01);

                if (rc1 < rc) {
                    path.arc(t0.cx, t0.cy, rc1, Math.atan2(t0.y01, t0.x01), Math.atan2(t1.y01, t1.x01), !cw);
                } else {
                    path.arc(t0.cx, t0.cy, rc1, Math.atan2(t0.y01, t0.x01), Math.atan2(t0.y11, t0.x11), !cw);
                    path.arc(0, 0, r1, Math.atan2(t0.cy + t0.y11, t0.cx + t0.x11), Math.atan2(t1.cy + t1.y11, t1.cx + t1.x11), !cw);
                    path.arc(t1.cx, t1.cy, rc1, Math.atan2(t1.y11, t1.x11), Math.atan2(t1.y01, t1.x01), !cw);
                }
            } else {
                path.moveTo(x01, y01);
                path.arc(0, 0, r1, a01, a11, !cw);
            }

            if (!(da0 > EPSILON)) {
                path.lineTo(x10, y10);
            } else if (rc0 > EPSILON) {
                const t0 = cornerTangents(x10, y10, x11, y11, r0, -rc0, cw);
                const t1 = cornerTangents(x01, y01, x00, y00, r0, -rc0, cw);

                path.lineTo(t0.cx + t0.x01, t0.cy + t0.y01);

                if (rc0 < rc) {
                    path.arc(t0.cx, t0.cy, rc0, Math.atan2(t0.y01, t0.x01), Math.atan2(t1.y01, t1.x01), !cw);
                } else {
                    path.arc(t0.cx, t0.cy, rc0, Math.atan2(t0.y01, t0.x01), Math.atan2(t0.y11, t0.x11), !cw);
                    path.arc(0, 0, r0, Math.atan2(t0.cy + t0.y11, t0.cx + t0.x11), Math.atan2(t1.cy + t1.y11, t1.cx + t1.x11), cw);
                    path.arc(t1.cx, t1.cy, rc0, Math.atan2(t1.y11, t1.x11), Math.atan2(t1.y01, t1.x01), !cw);
                }
            } else {
                path.arc(0, 0, r0, a10, a00, cw);
            }

            path.closePath();

            return String(path);
        }

        function donutPaths(values) {
            return pieAngles(values, values.length > 1 ? DONUT.pad : 0).map(arcPath);
        }

        function theirSlices(chart) {
            return [...chart.querySelectorAll('.modding-profile-beatmapsets__legend-item')].map((item) => ({
                key: item.dataset.sliceKey ?? '',
                colour: item.querySelector('.modding-profile-beatmapsets__swatch')?.style.getPropertyValue('--colour') ?? '',
                label: item.querySelector('.modding-profile-beatmapsets__label')?.textContent ?? '',
                value: Number((item.querySelector('.modding-profile-beatmapsets__value')?.textContent ?? '').replace(/\D/g, '')),
            }));
        }

        function donut(slices) {
            const bn = 'modding-profile-beatmapsets';
            const root = element('div', `${bn} ${PREFIX}-chart`);

            const svg = document.createElementNS(SVG_NS, 'svg');
            svg.setAttribute('aria-hidden', 'true');
            svg.setAttribute('class', 'donut-chart__svg');
            svg.setAttribute('viewBox', `0 0 ${DONUT.size} ${DONUT.size}`);

            const group = document.createElementNS(SVG_NS, 'g');
            group.setAttribute('transform', `translate(${DONUT.outer}, ${DONUT.outer})`);
            svg.append(group);

            const outlines = donutPaths(slices.map((slice) => slice.value));
            const paths = [];
            const items = [];
            let hovered = null;

            const paint = () => {
                for (const { node, key } of paths) {
                    node.classList.toggle('donut-chart__slice--dimmed', hovered != null && hovered !== key);
                }
                for (const { node, key } of items) {
                    node.classList.toggle(`${bn}__legend-item--dimmed`, hovered != null && hovered !== key);
                    node.classList.toggle(`${bn}__legend-item--highlighted`, hovered === key);
                }
            };

            const enter = (key) => () => { hovered = key; paint(); };
            const leave = () => { hovered = null; paint(); };

            const legend = element('ul', `${bn}__legend`);
            legend.addEventListener('mouseleave', leave);

            slices.forEach((slice, i) => {
                const node = document.createElementNS(SVG_NS, 'path');
                node.setAttribute('class', 'donut-chart__slice');
                node.setAttribute('d', outlines[i]);
                node.setAttribute('data-slice-key', slice.key);
                node.setAttribute('fill', slice.colour);
                node.addEventListener('mouseenter', enter(slice.key));
                node.addEventListener('mouseleave', leave);
                group.append(node);
                paths.push({ node, key: slice.key });

                const item = element('li', `${bn}__legend-item`);
                item.dataset.sliceKey = slice.key;
                item.addEventListener('mouseenter', enter(slice.key));

                const label = element('span', `${bn}__label`);
                const swatch = element('span', `${bn}__swatch`);
                swatch.style.setProperty('--colour', slice.colour);
                label.append(swatch, slice.label);

                item.append(label, element('span', `${bn}__value`, number(slice.value)));
                legend.append(item);
                items.push({ node: item, key: slice.key });
            });

            const box = element('div', 'donut-chart');
            box.append(svg);

            const holder = element('div', `${bn}__chart`);
            holder.append(box);

            root.append(holder, legend);

            return root;
        }

        let chartCounts = null;

        async function countAll(userId) {
            const counted = freshSections(userId);

            for (const section of counted) {
                while (section.streams.some((s) => !s.done)) await readMore(section);
            }

            if (counted.some((s) => s.refused || s.failed || s.abandoned)) return null;

            return counted
                .filter((s) => s.sets.length > 0)
                .map((s) => ({ key: `${PREFIX}-${s.id}`, colour: CHART_COLOUR[s.id], label: words()[s.titleKey], value: s.sets.length }));
        }

        function renderChart() {
            if (!chartCounts || chartCounts.length === 0) return;

            const top = document.querySelector('.profile-detail-stats-card--beatmapsets .profile-detail-stats-card__top');
            if (!top) return;

            const theirs = [...top.children].find((child) =>
                child.classList.contains('modding-profile-beatmapsets') && !child.classList.contains(`${PREFIX}-chart`));
            if (!theirs) return;

            const read = theirSlices(theirs);
            if (read.length === 0 && !theirs.classList.contains('modding-profile-beatmapsets--empty')) return;

            const slices = [...read, ...chartCounts];
            const signature = JSON.stringify(slices);
            const ours = top.querySelector(`.${PREFIX}-chart`);

            if (ours && ours.dataset.from === signature && theirs.classList.contains(`${PREFIX}-replaced`)) return;

            ensureStyle();

            const drawn = donut(slices);
            drawn.dataset.from = signature;

            theirs.classList.add(`${PREFIX}-replaced`);

            if (ours) ours.replaceWith(drawn);
            else theirs.after(drawn);
        }

        function idFromPage() {
            const fromPath = location.pathname.match(/^\/users\/(\d+)/);
            if (fromPath) return Number(fromPath[1]);

            const canonical = document.querySelector('link[rel="canonical"]')?.href ?? '';
            const fromCanonical = canonical.match(/\/users\/(\d+)/);

            return fromCanonical ? Number(fromCanonical[1]) : null;
        }

        function freshSections(userId) {
            return SECTIONS.map((section) => ({
                ...section,
                userId,
                visit,
                abandoned: false,
                sets: [],
                shown: INITIAL,
                loading: false,
                folded: false,
                refused: false,
                failed: false,
                streams: section.states.map((state) => ({ state, cursor: null, done: false })),
            }));
        }

        async function start() {
            const mine = freshSections(profileId);
            sections = mine;

            for (const section of mine) {
                await readMore(section);
            }

            if (sections === mine && mine.every((s) => !s.abandoned)) render();
        }

        let started = false;
        let chartStarted = false;
        let address = location.pathname;
        let yielded = false;

        function startChart() {
            if (!document.querySelector('.profile-detail-stats-card--beatmapsets')) return;

            const id = idFromPage();
            if (!id) return;

            chartStarted = true;
            profileId = id;

            const from = address;

            countAll(id)
                .then((counts) => {
                    if (address !== from || profileId !== id) return;

                    chartCounts = counts;
                    renderChart();
                })
                .catch((error) => console.error('[osu! Kai]', error));
        }

        function stop() {
            hidePopup();
            visit++;
            started = false;
            chartStarted = false;
            chartCounts = null;
            sections = null;
            profileId = null;
            document.querySelector(`.${PREFIX}`)?.remove();
            document.querySelector(`.${PREFIX}-chart`)?.remove();
            for (const node of document.querySelectorAll(`.${PREFIX}-replaced`)) node.classList.remove(`${PREFIX}-replaced`);
        }

        function claim(on) {
            if (on) document.documentElement.dataset.osuKaiGuest = '1';
            else delete document.documentElement.dataset.osuKaiGuest;
        }

        function oldGuestScript() {
            return page.__lkGuestBeatmaps === true
                || [...document.querySelectorAll('.lk-gd')].some((host) => !host.querySelector('.lk-gd__moved'));
        }

        function tick() {
            sweepPopups();

            if (location.pathname !== address) {
                address = location.pathname;
                yielded = false;
                stop();
            }

            if (!options().guestMore || yielded) return;

            if (oldGuestScript()) {
                yielded = true;
                stop();
                claim(false);
                return;
            }

            claim(true);

            if (!location.pathname.startsWith('/users/')) return;

            if (chartStarted) renderChart();
            else startChart();

            if (started) {
                if (sections && !document.querySelector(`.${PREFIX}`)) render();
                for (const section of sections ?? []) if (section.view) syncFold(section);
                return;
            }

            if (!document.querySelector('.page-extra__beatmapsets')) return;

            profileId = idFromPage();
            if (!profileId) return;

            started = true;
            start().catch((error) => console.error('[osu! Kai]', error));
        }

        function leave() {
            stop();
            address = null;
        }

        function off() {
            stop();
            claim(false);
        }

        window.addEventListener('pagehide', hidePopup);

        claim(options().guestMore && !oldGuestScript());

        return { tick, off, leave };
    })();

    let scopeQueued = false;

    new MutationObserver(() => {
        if (scopeQueued) return;
        scopeQueued = true;
        requestAnimationFrame(() => {
            scopeQueued = false;
            placeScopes();
            guestMore.tick();
            placeYears();
            markYears();
            markGuest();
        });
    }).observe(document.documentElement, { childList: true, subtree: true });

    document.addEventListener('click', (event) => {
        const button = event.target.closest?.('[data-kai-scope]');

        if (!button) return;

        event.preventDefault();

        const input = button
            .closest('.beatmapsets-search, .quick-search-input')
            ?.querySelector('.js-beatmapsets-search-input, .quick-search-input__input');

        if (!input) throw new Trouble(words().missing('.js-beatmapsets-search-input / .quick-search-input__input'));

        const next = scopeQuery(input.value, button.dataset.kaiScope);

        if (next == null) {
            input.focus();
            return;
        }

        Object.getOwnPropertyDescriptor(page.HTMLInputElement.prototype, 'value').set.call(input, next);
        input.dispatchEvent(new page.Event('input', { bubbles: true }));
        input.focus();
    });

    // Switch motion based on "Toggle switch" from designbookmark.com
    function springSwitch(on, label, onChange) {
        const TRAVEL = 14;
        const KNOB = 14;
        const STRETCH = 6;

        const element = document.createElement('button');
        element.type = 'button';
        element.className = 'kai-switch';
        element.setAttribute('role', 'switch');
        element.setAttribute('aria-checked', String(on));
        element.setAttribute('aria-label', label);

        const knob = document.createElement('i');
        element.append(knob);

        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const spring = (x, k, c) => ({ x, v: 0, t: x, k, c: reduce ? 2 * Math.sqrt(k) : c });
        const position = spring(on ? 1 : 0, 320, 18);
        const stretch = spring(0, 300, 20);

        const step = (s, dt) => {
            s.v += (-s.k * (s.x - s.t) - s.c * s.v) * dt;
            s.x += s.v * dt;
        };
        const clamp = (value) => Math.max(0, Math.min(1, value));

        const render = () => {
            const grow = clamp(stretch.x) * STRETCH;
            const x = position.x * TRAVEL;

            knob.style.width = `${(KNOB + grow).toFixed(2)}px`;
            knob.style.transform = `translateX(${(on ? x - grow * clamp(position.x) : x).toFixed(2)}px)`;
            element.style.background =
                `color-mix(in srgb, hsl(var(--hsl-pink-1)) ${(clamp(position.x) * 100).toFixed(1)}%, hsla(var(--hsl-c1), .2))`;
        };

        let frame = null;
        let last = 0;

        const loop = (now) => {
            const dt = Math.min((now - last) / 1000, 1 / 30);
            last = now;

            for (let i = 0; i < 4; i++) {
                step(position, dt / 4);
                step(stretch, dt / 4);
            }

            const settled = Math.abs(position.x - position.t) < 1e-3 && Math.abs(position.v) < 1e-3
                && Math.abs(stretch.x) < 1e-3 && Math.abs(stretch.v) < 1e-3;

            if (settled) {
                position.x = position.t;
                position.v = stretch.x = stretch.v = 0;
                frame = null;
            } else {
                frame = requestAnimationFrame(loop);
            }

            render();
        };

        element.onclick = () => {
            on = !on;
            element.setAttribute('aria-checked', String(on));
            position.t = on ? 1 : 0;
            if (!reduce) stretch.v = 60;
            onChange(on);

            if (frame === null) {
                last = performance.now();
                frame = requestAnimationFrame(loop);
            }
        };

        render();
        return element;
    }

    let closeOptions = null;

    function springEasing() {
        const u = 7.43;
        const points = [];

        for (let i = 0; i < 32; i++) {
            const t = i / 32;
            points.push((1 - (1 + u * t) * Math.exp(-u * t)).toFixed(4));
        }

        return `linear(${points.join(', ')}, 1)`;
    }

    // Stack panel motion from Kokonut UI (MIT): https://kokonutui.com/docs/navigation/stack-panel
    const STACK = { push: 420, pop: 340, height: 380, fade: 180, title: 280, parallax: 0.3, shade: 0.06 };
    const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

    function openOptions() {
        closeOptions?.();
        ensureStyle();

        const w = words();
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const time = (ms) => (reduce ? 0 : ms);
        const SPRING = springEasing();

        const dialog = document.createElement('div');
        dialog.className = 'kai-options';
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-label', w.options);

        const back = Object.assign(document.createElement('button'), { type: 'button', className: 'kai-back', hidden: true });
        back.append(Object.assign(document.createElement('span'), { className: 'fas fa-chevron-left' }), w.back);

        const titles = Object.assign(document.createElement('div'), { className: 'kai-stack__titles' });
        const closeButton = iconButton('fa-times', w.close, null, () => closeOptions?.());
        const head = Object.assign(document.createElement('div'), { className: 'kai-options__head' });
        head.append(back, titles, closeButton);

        const body = Object.assign(document.createElement('div'), { className: 'kai-stack' });
        dialog.append(head, body);

        const section = (title) => text(title, 'kai-options__section');

        const box = (...children) => {
            const element = Object.assign(document.createElement('div'), { className: 'kai-options__box' });
            element.append(...children);
            return element;
        };

        const toggle = (key, label) => {
            const element = Object.assign(document.createElement('label'), { className: 'kai-toggle' });
            const name = Object.assign(document.createElement('span'), { textContent: label });

            const input = springSwitch(options()[key], label, (on) => {
                setOption(key, on);
                applyFeature(key, on);
                if (key === 'friends') dateRow.disabled = !on;
            });

            element.append(name, input);
            return element;
        };

        const link = (label, detail, icon) => {
            const element = Object.assign(document.createElement('button'), { type: 'button', className: 'kai-link' });
            const name = Object.assign(document.createElement('span'), { className: 'kai-link__label', textContent: label });
            const value = Object.assign(document.createElement('span'), { className: 'kai-link__detail', textContent: detail });
            const glyph = Object.assign(document.createElement('span'), { className: `fas ${icon}` });
            element.append(name, value, glyph);
            return element;
        };

        const dateRow = link(w.dateFormat, options().dateFormat, 'fa-chevron-right');
        dateRow.disabled = !options().friends;

        const root = document.createElement('div');
        root.append(
            section(w.friendsPage),
            box(toggle('friends', w.friendsFeature), dateRow),
            section(w.beatmapPage),
            box(toggle('playcount', w.playcountFeature), toggle('alternate', w.alternateFeature), toggle('preview', w.previewFeature)),
            section(w.searchPage),
            box(toggle('search', w.searchFeature)),
            section(w.profilePage),
            box(toggle('guestMore', w.guestMoreFeature), toggle('guest', w.guestFeature), toggle('years', w.yearsFeature)),
        );

        const datePage = () => {
            const now = new Date().toISOString();
            const rows = DATE_FORMATS.map((format) => {
                const row = link(format, formatDate(now, format), 'fa-check');
                row.setAttribute('aria-pressed', String(format === options().dateFormat));
                row.onclick = () => {
                    setOption('dateFormat', format);
                    refreshDates();
                    for (const other of rows) other.setAttribute('aria-pressed', String(other === row));
                    dateRow.querySelector('.kai-link__detail').textContent = format;
                };
                return row;
            });

            const page = document.createElement('div');
            page.append(box(...rows));
            return page;
        };

        const stack = [];
        let busy = false;

        const makeTitle = (content) => {
            const element = Object.assign(document.createElement('span'), { className: 'kai-stack__title', textContent: content });
            titles.append(element);
            return element;
        };

        const makePage = (content) => {
            const page = Object.assign(document.createElement('div'), { className: 'kai-stack__page' });
            const shade = Object.assign(document.createElement('div'), { className: 'kai-stack__shade' });
            page.append(content, shade);
            body.append(page);
            return page;
        };

        const fitHeight = (page) => {
            const from = body.offsetHeight;
            const to = page.offsetHeight;

            body.style.height = `${to}px`;
            if (from !== to) body.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: time(STACK.height), easing: SPRING });
        };

        const push = (title, content, opener) => {
            if (busy) return;
            busy = true;

            const under = stack.at(-1);
            const width = body.clientWidth;
            const label = opener.querySelector('.kai-link__label');
            const page = makePage(content);
            stack.push({ title: makeTitle(title), page, opener });

            fitHeight(page);

            under.page.style.transform = `translateX(${-STACK.parallax * width}px)`;
            under.page.animate([{ transform: 'none' }, { transform: under.page.style.transform }], { duration: time(STACK.push), easing: SPRING });
            const shade = under.page.querySelector('.kai-stack__shade');
            shade.style.opacity = String(STACK.shade);
            shade.animate([{ opacity: 0 }, { opacity: STACK.shade }], { duration: time(STACK.push), easing: SPRING });

            page.classList.add('kai-stack__page--top');
            const slide = page.animate([{ transform: `translateX(${width}px)` }, { transform: 'none' }], { duration: time(STACK.push), easing: SPRING });

            const own = stack.at(-1).title;
            const from = label.getBoundingClientRect();
            const to = own.getBoundingClientRect();
            const scale = parseFloat(getComputedStyle(label).fontSize) / parseFloat(getComputedStyle(own).fontSize);
            const dx = from.left - to.left;
            const dy = from.top + from.height / 2 - (to.top + to.height / 2);
            own.animate(
                [{ transform: `translate(${dx}px, calc(-50% + ${dy}px)) scale(${scale})` }, { transform: 'translateY(-50%)' }],
                { duration: time(STACK.push), easing: SPRING },
            );

            const old = under.title;
            old.animate([{ opacity: 1, transform: 'translateY(-50%)' }, { opacity: 0, transform: 'translate(-40px, -50%)' }], { duration: time(STACK.fade), easing: EASE_OUT, fill: 'forwards' });

            back.hidden = false;
            back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time(STACK.fade) });
            back.focus({ preventScroll: true });

            slide.finished.then(() => {
                under.page.hidden = true;
                busy = false;
            });
        };

        const pop = () => {
            if (busy || stack.length < 2) return;
            busy = true;

            const top = stack.pop();
            const under = stack.at(-1);
            const width = body.clientWidth;
            const hadFocus = dialog.contains(document.activeElement);

            under.page.hidden = false;
            const shift = under.page.style.transform;
            under.page.style.transform = '';
            under.page.animate([{ transform: shift }, { transform: 'none' }], { duration: time(STACK.pop), easing: SPRING });
            const shade = under.page.querySelector('.kai-stack__shade');
            shade.style.opacity = '0';
            shade.animate([{ opacity: STACK.shade }, { opacity: 0 }], { duration: time(STACK.pop), easing: SPRING });

            fitHeight(under.page);

            const slide = top.page.animate([{ transform: 'none' }, { transform: `translateX(${width}px)` }], { duration: time(STACK.pop), easing: SPRING, fill: 'forwards' });

            top.title.animate([{ opacity: 1, transform: 'translateY(-50%)' }, { opacity: 0, transform: 'translate(40px, -50%)' }], { duration: time(STACK.fade), easing: EASE_OUT, fill: 'forwards' });
            under.title.getAnimations().forEach((animation) => animation.cancel());
            under.title.animate([{ opacity: 0, transform: 'translate(-24px, -50%)' }, { opacity: 1, transform: 'translateY(-50%)' }], { duration: time(STACK.title), easing: EASE_OUT });

            if (stack.length === 1) {
                back.animate([{ opacity: 1 }, { opacity: 0 }], { duration: time(STACK.fade) }).finished.then(() => { back.hidden = stack.length === 1; });
            }

            slide.finished.then(() => {
                top.page.remove();
                top.title.remove();
                busy = false;
                if (hadFocus) top.opener.focus({ preventScroll: true });
            });
        };

        back.onclick = pop;
        dateRow.onclick = () => push(w.dateFormat, datePage(), dateRow);

        const outside = (event) => {
            if (!dialog.contains(event.target) && !event.target.closest?.('.kai-options-button')) closeOptions?.();
        };

        const escape = (event) => {
            if (event.key !== 'Escape') return;
            if (stack.length > 1) pop();
            else closeOptions?.();
        };

        closeOptions = () => {
            dialog.remove();
            document.removeEventListener('mousedown', outside, true);
            document.removeEventListener('keydown', escape, true);
            closeOptions = null;
        };

        document.addEventListener('mousedown', outside, true);
        document.addEventListener('keydown', escape, true);

        const rect = document.querySelector('.kai-options-button')?.getBoundingClientRect();

        if (rect?.width) {
            dialog.style.left = `${rect.left}px`;
            dialog.style.bottom = `${document.documentElement.clientHeight - rect.top + 8}px`;
        }

        document.body.append(dialog);

        stack.push({ title: makeTitle(w.options), page: makePage(root), opener: null });
        body.style.height = `${stack[0].page.offsetHeight}px`;
    }

    let expertPlusWatch = null;

    function alignOptionsButton() {
        const button = document.querySelector('.kai-options-button');

        if (!button) return;

        const anchor = document.getElementById('osu-expertplus-fab-anchor');
        const fab = anchor?.querySelector('#osu-expertplus-fab');
        const rect = fab?.getBoundingClientRect();

        if (expertPlusWatch && expertPlusWatch.anchor !== anchor) {
            expertPlusWatch.resize.disconnect();
            expertPlusWatch.anchor = anchor;
            if (anchor) expertPlusWatch.resize.observe(anchor);
        }

        if (!rect?.width) {
            button.style.left = button.style.bottom = button.style.height = button.style.borderRadius = '';
            return;
        }

        let top = rect.top;

        for (const child of anchor.children) {
            const box = child.getBoundingClientRect();
            if (box.width > 0) top = Math.min(top, box.top);
        }

        button.style.left = `${rect.left}px`;
        button.style.bottom = `${document.documentElement.clientHeight - top + 8}px`;
        button.style.height = `${rect.height}px`;
        button.style.borderRadius = `${rect.height / 2}px`;
    }

    function watchExpertPlus() {
        expertPlusWatch?.added.disconnect();
        expertPlusWatch?.resize.disconnect();

        expertPlusWatch = {
            anchor: null,
            added: new MutationObserver(alignOptionsButton),
            resize: new ResizeObserver(alignOptionsButton),
        };

        expertPlusWatch.added.observe(document.body, { childList: true });
        alignOptionsButton();
    }

    window.addEventListener('resize', alignOptionsButton);

    function placeOptionsButton() {
        if (document.querySelector('.kai-options-button')) return;

        ensureStyle();

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'kai-options-button';
        button.setAttribute('aria-label', words().options);
        button.append(Object.assign(document.createElement('span'), { className: 'fas fa-cog' }), 'Kai');
        button.onclick = () => (closeOptions ? closeOptions() : openOptions());

        document.body.append(button);
        watchExpertPlus();
    }

    if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand(words().options, openOptions);
    }

    let busy = false;

    function stopFriends() {
        document.querySelector('.kai-panel')?.remove();
        cardObserver?.disconnect();
        cardObserver = null;
        for (const card of document.querySelector('.user-cards')?.children ?? []) card.style.display = '';
    }

    function stopPlaycount() {
        document.querySelector('.kai-playcount')?.remove();
        playcountObserver?.disconnect();
        playcountObserver = null;
        playcountPaint = null;
    }

    function applyFeature(key, on) {
        if (key === 'friends' && !on) stopFriends();
        if (key === 'playcount' && !on) stopPlaycount();
        if (key === 'search') {
            if (on) placeScopes();
            else removeScopes();
            return;
        }
        if (key === 'guestMore') {
            if (on) guestMore.tick();
            else guestMore.off();
            return;
        }
        if (key === 'guest') {
            if (on) markGuest();
            else unmarkGuest();
            return;
        }
        if (key === 'years') {
            if (on) {
                placeYears();
                markYears();
            } else {
                removeYears();
            }
            return;
        }
        if (key === 'preview') {
            paintStats(on ? pickerHover : null);
            return;
        }
        if (on) boot();
    }

    async function boot() {
        placeOptionsButton();
        guestMore.tick();
        placeYears();
        markYears();

        if (busy || document.querySelector('.kai-panel, .kai-playcount')) return;

        const enabled = options();
        let task = null;

        if (location.pathname.startsWith('/home/friends')) task = enabled.friends ? run : null;
        else if (/^\/beatmapsets\/\d+/.test(location.pathname)) task = enabled.playcount ? runPlaycount : null;

        if (!task) return;

        busy = true;

        try {
            await task();
        } finally {
            busy = false;
        }
    }

    document.addEventListener('turbo:before-cache', () => {
        stopFriends();
        stopPlaycount();
        removeScopes();
        unmarkGuest();
        removeYears();
        guestMore.leave();
        document.querySelector('.kai-options-button')?.remove();
        closeOptions?.();
        pickerHover = null;
        paintStats(null);
    });

    document.addEventListener('turbo:load', boot);

    boot();
})();
