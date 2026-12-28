import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildDatasetVerseSearchIndex,
  cleanSpokenArabicForSearch,
  evaluateQuizVoiceRecitation,
  findApproximateSearchSuggestions,
  findRecitedVerseInDataset,
  findTopRecitedVersesInDataset,
  levenshteinDistance,
  matchSpokenAgainstHidden,
  matchSpokenOnActivePage,
  matchSpokenSurahName,
  normalizedSimilarity,
  prepareTargetWord,
} from '../src/services/voiceReveal/guidedMatcher.ts';
import { tokenizeVerse, isSearchableToken } from '../src/search/arabicNormalize.ts';

function prepVerse(verseKey, text) {
  const toks = tokenizeVerse(text);
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    if (!isSearchableToken(toks[i])) continue;
    out.push(prepareTargetWord({ key: `${verseKey}:${i}`, verseKey, rawText: toks[i] }));
  }
  return out;
}

console.log('=== Tathbit — Voice Reveal Guided-Alignment, Same-Ayah-Locking & Audit Suite ===\n');

// 1. Levenshtein & Similarity primitives
assert.equal(levenshteinDistance('الرحمن', 'الرحمن'), 0);
assert.equal(levenshteinDistance('ملك', 'مالك'), 1);
assert.equal(normalizedSimilarity('ملك', 'مالك'), 0.75);
console.log('  ✓ Levenshtein & normalized similarity primitives verified');

const hafs = JSON.parse(fs.readFileSync(path.resolve('data/riwayat/hafs.json'), 'utf8'));
const page1Words = hafs.verses
  .filter((v) => v.page === 1)
  .flatMap((v) => prepVerse(`${v.surah}:${v.ayah}`, v.text));
const page2Words = hafs.verses
  .filter((v) => v.page === 2)
  .flatMap((v) => prepVerse(`${v.surah}:${v.ayah}`, v.text));

// 3. CRITICAL: Same-Ayah-Locking on Surah 1 (Basmala MUST NOT jump to Ayah 3!)
{
  const hiddenSet = new Set(page1Words.map((w) => w.key));

  // Recite Ayah 1: بسم الله الرحمن الرحيم -> reveals ONLY Ayah 1 (4 words), cursor moves to Ayah 2 (الحمد)
  const r1 = matchSpokenOnActivePage('بسم الله الرحمن الرحيم', page1Words, hiddenSet, {
    cursorIndex: 0,
    allowInitialAnchor: true,
  });
  assert.equal(r1.revealedKeys.length, 4, 'Ayah 1 must reveal all 4 words of Basmala');
  assert.ok(r1.revealedKeys.every((k) => k.startsWith('1:1:')), 'Must only reveal Ayah 1');
  for (const k of r1.revealedKeys) hiddenSet.delete(k);

  // Cursor is now locked on Ayah 2 (1:2). Repeat "الرحمن الرحيم" -> MUST NOT jump ahead to Ayah 3 (1:3)!
  const rRepeat = matchSpokenOnActivePage('الرحمن الرحيم', page1Words, hiddenSet, {
    cursorIndex: r1.nextCursorIndex,
    allowInitialAnchor: false,
  });
  assert.equal(
    rRepeat.revealedKeys.length,
    0,
    'Repeating الرحمن الرحيم while locked on Ayah 2 MUST NOT jump to Ayah 3!',
  );
  assert.equal(page1Words[rRepeat.nextCursorIndex].verseKey, '1:2', 'Cursor must stay locked on Ayah 2');

  // Even BEFORE locking (allowInitialAnchor: true), saying "الرحمن الرحيم" is AMBIGUOUS (appears in 1:1 & 1:3)
  const freshHidden = new Set(page1Words.map((w) => w.key));
  const rAmbig = matchSpokenOnActivePage('الرحمن الرحيم', page1Words, freshHidden, {
    cursorIndex: 0,
    allowInitialAnchor: true,
  });
  assert.equal(
    rAmbig.revealedKeys.length,
    0,
    'Ambiguous phrase الرحمن الرحيم must NOT trigger mid-page jump to Ayah 3',
  );
  console.log('  ✓ CRITICAL Same-Ayah-Locking verified (Surah 1 Basmala never jumps to Ayah 3)');
}

// 4. CRITICAL: Strict Page Limit (words on Page 2 MUST NEVER match while on Page 1!)
{
  const hiddenPage1 = new Set(page1Words.map((w) => w.key));
  // Recite Surah Al-Baqarah 2:2 ("ذلك الكتاب لا ريب فيه") which lives on Page 2
  const res = matchSpokenOnActivePage('ذلك الكتاب لا ريب فيه', page1Words, hiddenPage1, {
    cursorIndex: 0,
    allowInitialAnchor: true,
  });
  assert.equal(res.revealedKeys.length, 0, 'Page 2 words MUST NEVER match while active page is Page 1');
  assert.ok(page2Words.length > 0);
  console.log('  ✓ CRITICAL Strict Page Limit verified (Page 2 words never match on Page 1)');
}

// 5. Smart Mid-Page Initial Anchor (unique 2–3 word phrase on Page 1 locks cleanly to Ayah 5!)
{
  const hiddenPage1 = new Set(page1Words.map((w) => w.key));
  const res = matchSpokenOnActivePage('اياك نعبد واياك نستعين', page1Words, hiddenPage1, {
    cursorIndex: 0,
    allowInitialAnchor: true,
  });
  assert.equal(res.anchoredMidPage, true, 'Unique mid-page phrase should anchor cleanly');
  assert.equal(res.revealedKeys.length, 4, 'All 4 words of Ayah 5 should be revealed');
  assert.ok(res.revealedKeys.every((k) => k.startsWith('1:5:')), 'Revealed words must belong to Ayah 5');
  console.log('  ✓ Smart Mid-Page Initial Anchor verified (unique phrase locks cleanly on active page)');
}

// 6. Full Surah Al-Fatihah Hafs recitation word-by-word with Same-Ayah-Locking
{
  const hiddenSet = new Set(page1Words.map((w) => w.key));
  let cursor = 0;
  const chunks = [
    'بسم الله الرحمن الرحيم',
    'الحمد لله رب العالمين',
    'الرحمن الرحيم',
    'مالك يوم الدين',
    'إياك نعبد وإياك نستعين',
    'اهدنا الصراط المستقيم',
    'صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين',
  ];
  for (const chunk of chunks) {
    const res = matchSpokenOnActivePage(chunk, page1Words, hiddenSet, {
      cursorIndex: cursor,
      allowInitialAnchor: false,
    });
    assert.ok(res.revealedKeys.length > 0, `Expected match for chunk "${chunk}"`);
    for (const k of res.revealedKeys) hiddenSet.delete(k);
    cursor = res.nextCursorIndex;
  }
  assert.equal(hiddenSet.size, 0, 'Entire Surah Al-Fatihah must be revealed cleanly');
  console.log(`  ✓ Full Surah Al-Fatihah Hafs guided alignment (${page1Words.length} words) verified`);
}

// 7. Classical Uthmani, 2-to-1 contractions & Warsh cross-Riwaya variants
{
  const vocative = prepVerse('2:21', 'يَـٰٓأَيُّهَا ٱلنَّاسُ ٱعْبُدُوا۟ رَبَّكُمُ');
  assert.equal(matchSpokenAgainstHidden('يا أيها الناس اعبدوا ربكم', vocative).revealedKeys.length, vocative.length);

  const warsh = JSON.parse(fs.readFileSync(path.resolve('data/riwayat/warsh.json'), 'utf8'));
  const wPage1 = warsh.verses.filter((v) => v.page === 1).flatMap((v) => prepVerse(`w1:${v.ayah}`, v.text));
  const wHidden = new Set(wPage1.map((w) => w.key));
  const wRes = matchSpokenOnActivePage(
    'الحمد لله رب العالمين الرحمن الرحيم مالك يوم الدين اياك نعبد واياك نستعين اهدنا الصراط المستقيم صراط الذين انعمت عليهم غير المغضوب عليهم ولا الضالين',
    wPage1,
    wHidden,
    { cursorIndex: 0, allowInitialAnchor: false },
  );
  assert.equal(wRes.revealedKeys.length, wPage1.length, 'Warsh Page 1 (مَلِكِ/مالك & dotless yeh) must match 100%');
  console.log('  ✓ Uthmani contractions & Warsh variants verified');
}

// 8. Same-Ayah 1-word Auto-Catchup & Short-Word Safety
{
  const verse = prepVerse('2:2', 'ذَٰلِكَ ٱلْكِتَـٰبُ لَا رَيْبَ فِيهِ هُدًى لِّلْمُتَّقِينَ');
  // Strict Hifz Voice Reveal: skipping "الكتاب" (index 1) reveals ONLY the 3 spoken words [0, 2, 3], leaving "الكتاب" HIDDEN!
  const hiddenSet = new Set(verse.map((w) => w.key));
  const r = matchSpokenOnActivePage('ذلك لا ريب', verse, hiddenSet, { cursorIndex: 0 });
  assert.deepEqual(
    r.revealedKeys,
    ['2:2:0', '2:2:2', '2:2:3'],
    'Strict Hifz Voice Reveal must NOT reveal skipped/unheard word 2:2:1',
  );
  for (const k of r.revealedKeys) hiddenSet.delete(k);

  // Repeat Rescan on Hifz page: repeating the earlier verse unlocks ONLY the missed word "الكتاب" (2:2:1)!
  const pageWith2Verses = [
    ...verse,
    ...prepVerse('2:3', 'ٱلَّذِينَ يُؤْمِنُونَ بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ'),
  ];
  const hidden2 = new Set(pageWith2Verses.map((w) => w.key));
  // Simulate skipping 2:2:1 ("الكتاب") while finishing the rest of 2:2, so cursor is now on 2:3:0
  for (const w of verse) {
    if (w.key !== '2:2:1') hidden2.delete(w.key);
  }
  const cursorAt23 = pageWith2Verses.findIndex((w) => w.verseKey === '2:3');
  const rRepeatEarlier = matchSpokenOnActivePage(
    'ذلك الكتاب لا ريب فيه',
    pageWith2Verses,
    hidden2,
    { cursorIndex: cursorAt23, allowInitialAnchor: false },
  );
  assert.deepEqual(
    rRepeatEarlier.revealedKeys,
    ['2:2:1'],
    'Repeating earlier incomplete verse 2:2 must unlock the missed hidden word 2:2:1!',
  );
  assert.equal(
    pageWith2Verses[rRepeatEarlier.nextCursorIndex].verseKey,
    '2:3',
    'Cursor must remain ready at 2:3 after filling the earlier gap',
  );

  // Short-word strictness
  const shortTargets = prepVerse('test:short', 'فِى مِن لَا مَا قُلْ لَكُمْ');
  assert.equal(matchSpokenAgainstHidden('من', shortTargets).revealedKeys.length, 0);
  assert.equal(matchSpokenAgainstHidden('كل', [shortTargets[4]]).revealedKeys.length, 0);
  assert.equal(matchSpokenAgainstHidden('بكم', [shortTargets[5]]).revealedKeys.length, 0);
  console.log('  ✓ Strict no-auto-skip Voice Reveal & short-word strictness verified');
}

// 8b. Al-Huruf al-Muqatta'at (disconnected opening letters across Surahs & Riwayat)
{
  const baqarah12 = [
    ...prepVerse('2:1', 'الٓمٓ'),
    ...prepVerse('2:2', 'ذَٰلِكَ ٱلْكِتَـٰبُ لَا رَيْبَ فِيهِ هُدًى لِّلْمُتَّقِينَ'),
  ];
  const hiddenB = new Set(baqarah12.map((w) => w.key));
  const rAlifLamMim = matchSpokenOnActivePage('ألف لام ميم ذلك الكتاب لا ريب فيه', baqarah12, hiddenB, {
    cursorIndex: 0,
    allowInitialAnchor: false,
  });
  assert.equal(rAlifLamMim.revealedKeys.length, 6, 'ألف لام ميم + ذلك الكتاب لا ريب فيه must reveal 2:1 and first 5 words of 2:2');
  assert.equal(rAlifLamMim.revealedKeys[0], '2:1:0');

  const cases = [
    ['7:1', 'الٓمٓصٓ', 'ألف لام ميم صاد'],
    ['10:1', 'الٓرۚ', 'ألف لام را'],
    ['13:1', 'الٓمٓرۚ', 'ألف لام ميم راء'],
    ['19:1', 'كٓهيعٓصٓ', 'كاف ها يا عين صاد'],
    ['20:1', 'طه', 'طا ها'],
    ['26:1', 'طسٓمٓ', 'طا سين ميم'],
    ['27:1', 'طسٓۚ', 'طا سين'],
    ['36:1', 'يسٓ', 'يا سين'],
    ['36:1', 'يسٓ', 'ياسين'],
    ['38:1', 'صٓۚ', 'صاد'],
    ['40:1', 'حمٓ', 'حا ميم'],
    ['42:2', 'عٓسٓقٓ', 'عين سين قاف'],
    ['50:1', 'قٓۚ', 'قاف'],
    ['68:1', 'نٓۚ', 'نون'],
    // Warsh spelling of Alif-Lam-Mim & Kaf-Ha-Ya-Ayn-Sad
    ['2:1', 'أَلَٓمِّٓۖ', 'الف لام ميم'],
    ['19:1', 'كَٓه۪ي۪عَٓصَٓۖ', 'كاف هاء ياء عين صاد'],
  ];
  for (const [vk, raw, spoken] of cases) {
    const words = prepVerse(vk, raw);
    const hidden = new Set(words.map((w) => w.key));
    const res = matchSpokenOnActivePage(spoken, words, hidden, { cursorIndex: 0 });
    assert.equal(res.revealedKeys.length, 1, `Muqatta'at ${vk} (${raw}) must match spoken "${spoken}"`);
  }

  // Verify consumedSpokenCount enables seamless cross-page handoff
  const endOfPage1 = prepVerse('1:7', 'وَلَا ٱلضَّالِّينَ');
  const hEnd = new Set(endOfPage1.map((w) => w.key));
  const spill = matchSpokenOnActivePage('ولا الضالين ألف لام ميم', endOfPage1, hEnd, { cursorIndex: 0 });
  assert.equal(spill.nextCursorKey, null, 'Page end must report nextCursorKey=null');
  assert.equal(spill.consumedSpokenCount, 2, 'Only first 2 spoken words belong to Page 1');
  assert.equal(spill.totalSpokenCount, 5, 'Remaining 3 spoken words ready to carry over to Page 2');
  console.log("  ✓ All 14 Muqatta'at (Hafs + Warsh) & cross-page handoff verified");
}

// 9. Verify all 17 READMEs have NO GitHub Gist / Fork instructions & document Voice Reveal + Google/Supabase
{
  const readmes = [
    'README.md',
    'README.de.md',
    'README.ar.md',
    ...['fr', 'es', 'it', 'nl', 'tr', 'ru', 'uk', 'bs', 'id', 'ms', 'zh', 'ur', 'bn', 'fa'].map(
      (c) => `docs/readme/README.${c}.md`,
    ),
  ];
  for (const rel of readmes) {
    const txt = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.ok(txt.includes('Web Speech API'), `Missing Voice Reveal docs in ${rel}`);
    assert.ok(txt.includes('Supabase'), `Missing Supabase docs in ${rel}`);
    assert.ok(!/GitHub Gist|github\.com\/settings\/tokens/i.test(txt), `Leftover GitHub Gist instructions in ${rel}`);
    assert.ok(!/Whisper|85\s*MB|85\s*Mo|٨٥/i.test(txt), `Leftover local Whisper reference in ${rel}`);
  }
  console.log(`  ✓ All ${readmes.length} README files verified (Cloudflare/Supabase + Web Speech Voice Reveal, zero Whisper/Gist leftovers)`);
}

// 10. Recite-to-Find across full 6,236-verse Hafs dataset + Quiz Voice Recitation Check + Voice Search cleaner
{
  const hafsRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'data/riwayat/hafs.json'), 'utf8'),
  );
  const searchIndex = buildDatasetVerseSearchIndex(hafsRaw.verses);
  assert.equal(searchIndex.length, 6236, 'Full Hafs dataset indexed');

  // Recite 3:2 exact full verse ("اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ") -> locates 3:2
  const imran2 = findRecitedVerseInDataset('الله لا اله الا هو الحي القيوم', searchIndex, 1);
  assert.ok(imran2, 'Should locate 3:2 exact full verse');
  assert.equal(`${imran2.verse.surah}:${imran2.verse.ayah}`, '3:2');

  // Recite Ayat al-Kursi with continuation -> jumps straight to 2:255 (Page 42)
  const kursi = findRecitedVerseInDataset(
    'الله لا اله الا هو الحي القيوم لا تاخذه سنة ولا نوم',
    searchIndex,
    1,
  );
  assert.ok(kursi, 'Should locate Ayat al-Kursi 2:255');
  assert.equal(`${kursi.verse.surah}:${kursi.verse.ayah}`, '2:255');
  assert.equal(kursi.verse.page, 42);

  // Recite Al-Ikhlas 112:1 -> jumps straight to 112:1 (Page 604)
  const ikhlas = findRecitedVerseInDataset('قل هو الله احد', searchIndex, 1);
  assert.ok(ikhlas, 'Should locate Surah Al-Ikhlas 112:1');
  assert.equal(`${ikhlas.verse.surah}:${ikhlas.verse.ayah}`, '112:1');

  // Recite Uthmani verse with modern Imla'i spelling ("الصلاة") -> locates 2:3
  const baq3 = findRecitedVerseInDataset('الذين يؤمنون بالغيب ويقيمون الصلاة', searchIndex, 1);
  assert.ok(baq3, 'Should locate 2:3 with Imla\'i spelling');
  assert.equal(`${baq3.verse.surah}:${baq3.verse.ayah}`, '2:3');

  // Multi-match "Did you mean...?" across entire 6,236-verse Quran:
  // 1) Repeated verse in Surah Ar-Rahman (unlimited maxResults = 0 MUST return all 31 verses!)
  const multiAll = findTopRecitedVersesInDataset('فباي الاء ربكما تكذبان', searchIndex, undefined, 0);
  assert.equal(multiAll.length, 31, `Repeated Ar-Rahman verse must return all 31 occurrences when unlimited (got ${multiAll.length})`);
  assert.ok(multiAll.every((m) => m.verse.surah === 55 && m.matchedPhrase.length > 0));

  // 2) Short exact verse ALSO contained in longer verses ("الحمد لله رب العالمين") -> MUST return > 1 match!
  const hamdMulti = findTopRecitedVersesInDataset('الحمد لله رب العالمين', searchIndex, undefined, 8);
  assert.ok(hamdMulti.length >= 4, `Expected >=4 matches for الحمد لله رب العالمين, got ${hamdMulti.length}`);

  // 3) Approximate 0-hit Search extrapolation (1-word typo AND multi-word typo)
  const typoWord = findApproximateSearchSuggestions('الرحمنن', searchIndex, 5);
  assert.ok(typoWord.length > 0, '1-word typo should extrapolate Quranic word suggestions');
  const typoPhrase = findApproximateSearchSuggestions('الحمد لله رب العالمنن', searchIndex, 5);
  assert.ok(typoPhrase.length > 0, 'Multi-word typo should extrapolate Quranic phrase suggestions');

  // Single noisy word MUST NOT trigger any random jump!
  const noise = findRecitedVerseInDataset('الله', searchIndex, 1);
  assert.equal(noise, null, 'Single word must never trigger a random verse jump');

  // Quiz Voice Recitation Check: strict "very close" verification
  const vIkhlas = hafsRaw.verses.find((v) => v.surah === 112 && v.ayah === 1);
  const vBaq2 = hafsRaw.verses.find((v) => v.surah === 2 && v.ayah === 2);
  assert.ok(vIkhlas && vBaq2);

  const qGood = evaluateQuizVoiceRecitation('قل هو الله احد', vIkhlas);
  assert.equal(qGood.matched, true, 'Exact recitation of 112:1 must match');

  const qWrong = evaluateQuizVoiceRecitation('الحمد لله رب العالمين', vIkhlas);
  assert.equal(qWrong.matched, false, 'Unrelated verse must NOT match 112:1');

  const qPartialLong = evaluateQuizVoiceRecitation('ذلك الكتاب', vBaq2);
  assert.equal(qPartialLong.matched, false, 'Only 2 words of a 7-word verse must NOT reveal');
  assert.equal(qPartialLong.revealedTokenIndices.length, 2, 'Strict partial reveal unlocks ONLY the 2 spoken words');

  // Skipping one word in the middle reveals the recognized words around it while keeping matched === false!
  const qSkippedMiddle = evaluateQuizVoiceRecitation('ذلك الكتاب لا فيه هدى للمتقين', vBaq2);
  assert.equal(qSkippedMiddle.matched, false, 'Missing a word in a 7-word verse must NOT mark full match');
  assert.ok(qSkippedMiddle.revealedTokenIndices.length >= 5 && qSkippedMiddle.revealedTokenIndices.length < 7);

  // Quiz Repeat Rescan: repeating the verse (or missed phrase) after skipping a word unlocks the gap & marks matched!
  const qRepeatFull = evaluateQuizVoiceRecitation(
    'ذلك الكتاب لا فيه هدى للمتقين ذلك الكتاب لا ريب فيه هدى للمتقين',
    vBaq2,
  );
  assert.equal(qRepeatFull.matched, true, 'Repeating verse in Quiz must fill the missed word and match');
  assert.equal(qRepeatFull.revealedTokenIndices.length, 7);

  const qRepeatPhrase = evaluateQuizVoiceRecitation(
    'ذلك الكتاب لا فيه هدى للمتقين لا ريب فيه',
    vBaq2,
  );
  assert.equal(qRepeatPhrase.matched, true, 'Repeating missed phrase in Quiz must fill the gap and match');

  // Surah Name Voice Matching (including Muqatta'at & optional "سورة" prefix)
  assert.equal(matchSpokenSurahName('سورة البقرة', 2, 'البقرة'), true);
  assert.equal(matchSpokenSurahName('البقره', 2, 'البقرة'), true);
  assert.equal(matchSpokenSurahName('سورة ياسين', 36, 'يس'), true);
  assert.equal(matchSpokenSurahName('يا سين', 36, 'يس'), true);
  assert.equal(matchSpokenSurahName('طاها', 20, 'طه'), true);
  assert.equal(matchSpokenSurahName('سورة قاف', 50, 'ق'), true);
  assert.equal(matchSpokenSurahName('سورة آل عمران', 3, 'آل عمران'), true);
  assert.equal(matchSpokenSurahName('سورة الناس', 2, 'البقرة'), false);

  const qFullLong = evaluateQuizVoiceRecitation('ذلك الكتاب لا ريب فيه هدى للمتقين', vBaq2);
  assert.equal(qFullLong.matched, true, 'Full recitation of 2:2 must match');
  assert.equal(qFullLong.revealedTokenIndices.length, 7);

  const qFromHint = evaluateQuizVoiceRecitation('لا ريب فيه هدى للمتقين', vBaq2, 2);
  assert.equal(qFromHint.matched, true, 'Continuing right after 2-word starter hint must match');
  assert.equal(qFromHint.revealedTokenIndices.length, 7);

  // Voice Search cleaner (including Uthmani sukun U+06E1 and Alif Wasla U+0671 — never splits words!)
  assert.equal(
    cleanSpokenArabicForSearch('  الْحَمْدُ لِلَّهِ، رَبِّ 123 ! '),
    'الحمد لله رب',
  );
  assert.equal(
    cleanSpokenArabicForSearch('ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'),
    'الرحمن الرحيم',
    'Uthmani sukun U+06E1 must be stripped without splitting words into two tokens',
  );
  const typoSingleChip = findApproximateSearchSuggestions('الرحمنن', searchIndex, 5);
  assert.ok(
    typoSingleChip.includes('الرحمن'),
    `1-word typo "الرحمنن" must suggest clean "الرحمن" (got: ${JSON.stringify(typoSingleChip)})`,
  );

  console.log('  ✓ Recite-to-Find (6,236 Hafs verses), Quiz Voice Check (strict closeness), & Voice Search cleaner verified');
}

console.log('\nALL VOICE REVEAL & ARCHITECTURE TESTS PASSED SUCCESSFULLY!');
