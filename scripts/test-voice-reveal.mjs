import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  levenshteinDistance,
  matchSpokenAgainstHidden,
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

console.log('=== Tathbit — Voice Reveal Guided-Alignment Unit Test Suite ===\n');

// 1. Levenshtein & Similarity primitives
assert.equal(levenshteinDistance('الرحمن', 'الرحمن'), 0);
assert.equal(levenshteinDistance('ملك', 'مالك'), 1);
assert.equal(normalizedSimilarity('ملك', 'مالك'), 0.75);
console.log('  ✓ Levenshtein & normalized similarity primitives verified');

// 2. Standard Al-Fatihah recitation (Hafs Uthmani vs modern Arabic ASR without tashkeel)
{
  const hafsPath = path.resolve('data/riwayat/hafs.json');
  const hafs = JSON.parse(fs.readFileSync(hafsPath, 'utf8'));
  const fatihah = hafs.verses.filter((v) => v.surah === 1);
  let hidden = fatihah.flatMap((v) => prepVerse(`1:${v.ayah}`, v.text));
  const initialCount = hidden.length;
  assert.ok(initialCount >= 25, 'Al-Fatihah should have >= 25 searchable tokens');

  // Stream phrase by phrase like Web Speech API / Whisper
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
    const res = matchSpokenAgainstHidden(chunk, hidden);
    assert.ok(res.revealedKeys.length > 0, `Expected match for chunk "${chunk}"`);
    const revSet = new Set(res.revealedKeys);
    hidden = hidden.filter((w) => !revSet.has(w.key));
  }
  assert.equal(hidden.length, 0, 'Entire Surah Al-Fatihah should be revealed cleanly');
  console.log(`  ✓ Full Surah Al-Fatihah Hafs guided alignment (${initialCount} words) verified`);
}

// 3. Classical Uthmani vs Modern Arabic Imla'i spellings
{
  const targets = prepVerse(
    '2:3',
    'ٱلَّذِينَ يُؤْمِنُونَ بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا رَزَقْنَـٰهُمْ يُنفِقُونَ',
  );
  const res = matchSpokenAgainstHidden(
    'الذين يؤمنون بالغيب ويقيمون الصلاة ومما رزقناهم ينفقون',
    targets,
  );
  assert.equal(res.revealedKeys.length, targets.length, 'All Uthmani words must match Imla’i speech');

  const extra = prepVerse('2:124', 'إِبْرَٰهِـۧمَ ٱلسَّمَـٰوَٰتِ ذَٰلِكَ ٱلْحَيَوٰةَ ٱلزَّكَوٰةَ');
  const extraRes = matchSpokenAgainstHidden('ابراهيم السماوات ذلك الحياة الزكاة', extra);
  assert.equal(extraRes.revealedKeys.length, extra.length, 'Dagger-alif & waw-alif words must match');
  console.log('  ✓ Uthmani-to-Imla’i spelling alignment (الصلاة / السماوات / إبراهيم / ذلك) verified');
}

// 4. Contracted 2-spoken-to-1-Uthmani & 1-spoken-to-2-target forms
{
  const vocative = prepVerse('2:21', 'يَـٰٓأَيُّهَا ٱلنَّاسُ ٱعْبُدُوا۟ رَبَّكُمُ');
  const res = matchSpokenAgainstHidden('يا أيها الناس اعبدوا ربكم', vocative);
  assert.equal(res.revealedKeys.length, vocative.length, '2-token "يا أيها" must match contracted "يَـٰٓأَيُّهَا"');

  const merged = prepVerse('2:240', 'فِى مَا فَعَلْنَ');
  const mergedRes = matchSpokenAgainstHidden('فيما فعلن', merged);
  assert.equal(mergedRes.revealedKeys.length, merged.length, '1-token "فيما" must match "فِى" + "مَا"');
  console.log('  ✓ 2-to-1 vocative contraction (يا أيها ↔ يَـٰٓأَيُّهَا) & 1-to-2 merged forms verified');
}

// 5. Warsh & Cross-Riwaya phonetic/orthographic variants
{
  const warshPath = path.resolve('data/riwayat/warsh.json');
  const warsh = JSON.parse(fs.readFileSync(warshPath, 'utf8'));
  // Warsh Al-Fatihah uses مَلِكِ (instead of مَـٰلِكِ) & ٱلَّذِے (dotless yeh)
  const wFatihah = warsh.verses.filter((v) => v.surah === 1);
  let hidden = wFatihah.flatMap((v) => prepVerse(`w1:${v.ayah}`, v.text));

  // Reciter / ASR says "مالك يوم الدين" against Warsh "ملك يوم الدين"
  const fullSpeech =
    'الحمد لله رب العالمين الرحمن الرحيم مالك يوم الدين اياك نعبد واياك نستعين اهدنا الصراط المستقيم صراط الذين انعمت عليهم غير المغضوب عليهم ولا الضالين';
  const res = matchSpokenAgainstHidden(fullSpeech, hidden);
  const revSet = new Set(res.revealedKeys);
  hidden = hidden.filter((w) => !revSet.has(w.key));
  assert.equal(hidden.length, 0, 'Warsh Al-Fatihah must align cleanly even with مالك/ملك & dotless yeh');

  // Warsh 2:2-3 (يومنون, الصلوة, السماء with hamza elision)
  const wCustom = prepVerse('w2:3', 'ٱلَّذِينَ يُومِنُونَ بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ ٱلسَّمَآءِ');
  const wRes = matchSpokenAgainstHidden('الذين يؤمنون بالغيب ويقيمون الصلاة السما', wCustom);
  assert.equal(wRes.revealedKeys.length, wCustom.length, 'Warsh يومنون / الصلوة / السماء must match');
  console.log('  ✓ Warsh & cross-Riwaya variants (مَلِكِ/مالك, يُومِنُونَ/يؤمنون, dotless yeh, hamza elision) verified');
}

// 6. Lookahead Auto-Catchup (3–4 words) + Far-Jump Guard
{
  const targets = prepVerse(
    '2:2',
    'ذَٰلِكَ ٱلْكِتَـٰبُ لَا رَيْبَ فِيهِ هُدًى لِّلْمُتَّقِينَ',
  );
  // Suppose ASR drops "ذلك" and "الكتاب" (words 0 & 1) and hears "ريب" (word 3, offset 3 -> wait: let's test offset 2: "الكتاب" dropped, hears "ريب")
  const catchup = matchSpokenAgainstHidden('ذلك ريب', targets);
  // "ذلك" reveals word 0; then "ريب" is at offset 2 from "الكتاب" (skips الكتاب & لا) -> auto-catchup reveals 0, 1, 2, 3!
  assert.equal(catchup.revealedKeys.length, 4, 'Auto-catchup must reveal skipped words between N and N+2');
  assert.equal(catchup.lastRevealedKey, targets[3].key);

  // Far-jump guard: saying only the 6th word ("للمتقين", offset 6 > 4) must NOT jump across the whole verse
  const farRes = matchSpokenAgainstHidden('للمتقين', targets);
  assert.equal(farRes.revealedKeys.length, 0, 'Word outside 4-word lookahead window must NOT trigger jump');
  console.log('  ✓ Lookahead auto-catchup (N+1/N+2) & far-jump guard verified');
}

// 7. Short-word strictness (no spurious matches on <= 3 char particles)
{
  const shortTargets = prepVerse('test:short', 'فِى مِن لَا مَا قُلْ لَكُمْ');
  assert.equal(matchSpokenAgainstHidden('من', shortTargets).revealedKeys.length, 0, 'من must not match في at offset 0 or jump to offset 1 alone');
  assert.equal(matchSpokenAgainstHidden('كل', [shortTargets[4]]).revealedKeys.length, 0, 'كل must not match قل');
  assert.equal(matchSpokenAgainstHidden('بكم', [shortTargets[5]]).revealedKeys.length, 0, 'بكم must not match لكم');
  assert.equal(matchSpokenAgainstHidden('في', shortTargets).revealedKeys.length, 1, 'Exact في must match at offset 0');

  // Consecutive short-word confirmation at lookahead offset 1: "من لا" skips "في" safely!
  const confirmed = matchSpokenAgainstHidden('من لا', shortTargets);
  assert.equal(confirmed.revealedKeys.length, 3, 'Confirmed 2-word sequence "من لا" should safely catch up');
  console.log('  ✓ Short-word strictness (في/من/قل/كل/لكم/بكم) & 2-word confirmation verified');
}

// 8. Fuzzy matching for slight ASR / Tajweed transcription glitches (>= 70%)
{
  const targets = prepVerse('1:6', 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ ٱلضَّآلِّينَ');
  const res = matchSpokenAgainstHidden('اهدنا الصراط المستقم الظالين', targets);
  assert.equal(res.revealedKeys.length, targets.length, 'Minor ASR glitches (المستقم / الظالين) must still match cleanly');
  console.log('  ✓ Fuzzy ASR/Tajweed tolerance (>= 70%) verified');
}

// 9. Whisper overlapping window repeat resilience + manual +Word interoperability
{
  const targets = prepVerse('112:1', 'قُلْ هُوَ ٱللَّهُ أَحَدٌ ٱللَّهُ ٱلصَّمَدُ');
  // Window 1 reveals "قل هو الله"
  const r1 = matchSpokenAgainstHidden('قل هو الله', targets);
  assert.equal(r1.revealedKeys.length, 3);
  let remaining = targets.slice(3); // ["أحد", "الله", "الصمد"]

  // User manually clicks "+ Word" -> reveals "أحد"
  remaining = remaining.slice(1); // ["الله", "الصمد"]

  // Window 2 overlaps previous speech "هو أحد الله الصمد" -> skips already-revealed words & reveals remaining 2!
  const r2 = matchSpokenAgainstHidden('هو أحد الله الصمد', remaining);
  assert.equal(r2.revealedKeys.length, 2);
  console.log('  ✓ Overlapping window repeats & manual +Word interoperability verified');
}

// 10. Verify all 17 READMEs mention Voice Reveal / Web Speech API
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
  }
  console.log(`  ✓ All ${readmes.length} README files document Voice Reveal (Online + Offline AI)`);
}

console.log('\nALL VOICE REVEAL TESTS PASSED SUCCESSFULLY!');
