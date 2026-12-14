/* ============================================================
   nlp.js — Lightweight NLP matching engine for XtronChat
   Pure utility. No DOM. No side effects. Exposes window.XtronNLP
   ============================================================ */

(function (global) {
  'use strict';

  // ---------- Porter stemmer (compact) ----------
  // Reduces words to their stem: khatiyans -> khatiyan, plots -> plot
  const stemmer = (function () {
    const step2list = {
      ational:'ate', tional:'tion', enci:'ence', anci:'ance', izer:'ize',
      bli:'ble', alli:'al', entli:'ent', eli:'e', ousli:'ous',
      ization:'ize', ation:'ate', ator:'ate', alism:'al', iveness:'ive',
      fulness:'ful', ousness:'ous', aliti:'al', iviti:'ive', biliti:'ble',
      logi:'log'
    };
    const step3list = {
      icate:'ic', ative:'', alize:'al', iciti:'ic', ical:'ic', ful:'', ness:''
    };
    const c = '[^aeiou]', v = '[aeiouy]', C = c + '[^aeiouy]*', V = v + '[aeiou]*';
    const mgr0 = new RegExp('^(' + C + ')?' + V + C);
    const meq1 = new RegExp('^(' + C + ')?' + V + C + '(' + V + ')?$');
    const mgr1 = new RegExp('^(' + C + ')?' + V + C + V + C);
    const s_v = new RegExp('^(' + C + ')?' + v);

    function stem(w) {
      if (w.length < 3) return w;
      let stem = w, suffix, firstch, re, re2, re3, re4;
      const fp = w.charAt(0);
      if (fp === 'y') w = 'Y' + w.substr(1);

      // Step 1a
      if (/^(.+?)(ss|i)es$/.test(w)) w = w.replace(/^(.+?)(ss|i)es$/, '$1$2');
      else if (/^(.+?)([^s])s$/.test(w)) w = w.replace(/^(.+?)([^s])s$/, '$1$2');

      // Step 1b
      if (/^(.+?)eed$/.test(w)) {
        re = /^(.+?)eed$/;
        if (mgr0.test(re.exec(w)[1])) w = w.replace(/.$/, '');
      } else if (/^(.+?)(ed|ing)$/.test(w)) {
        re = /^(.+?)(ed|ing)$/;
        stem = re.exec(w)[1];
        if (s_v.test(stem)) {
          w = stem;
          if (/(at|bl|iz)$/.test(w)) w = w + 'e';
          else if (/([^aeiouylsz])\1$/.test(w)) w = w.replace(/.$/, '');
          else if (new RegExp('^' + C + v + '[^aeiouwxy]$').test(w)) w = w + 'e';
        }
      }

      // Step 1c
      if (/^(.+?)y$/.test(w)) {
        re = /^(.+?)y$/;
        stem = re.exec(w)[1];
        if (s_v.test(stem)) w = stem + 'i';
      }

      // Step 2
      if (/^(.+?)(ational|tional|enci|anci|izer|bli|alli|entli|eli|ousli|ization|ation|ator|alism|iveness|fulness|ousness|aliti|iviti|biliti|logi)$/.test(w)) {
        re = /^(.+?)(ational|tional|enci|anci|izer|bli|alli|entli|eli|ousli|ization|ation|ator|alism|iveness|fulness|ousness|aliti|iviti|biliti|logi)$/;
        stem = re.exec(w)[1];
        suffix = re.exec(w)[2];
        if (mgr0.test(stem)) w = stem + step2list[suffix];
      }

      // Step 3
      if (/^(.+?)(icate|ative|alize|iciti|ical|ful|ness)$/.test(w)) {
        re = /^(.+?)(icate|ative|alize|iciti|ical|ful|ness)$/;
        stem = re.exec(w)[1];
        suffix = re.exec(w)[2];
        if (mgr0.test(stem)) w = stem + step3list[suffix];
      }

      // Step 4
      if (/^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/.test(w)) {
        re = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/;
        stem = re.exec(w)[1];
        if (mgr1.test(stem)) w = stem;
      } else if (/^(.+?)(s|t)(ion)$/.test(w)) {
        re = /^(.+?)(s|t)(ion)$/;
        stem = re.exec(w)[1] + re.exec(w)[2];
        if (mgr1.test(stem)) w = stem;
      }

      // Step 5
      if (/^(.+?)e$/.test(w)) {
        re = /^(.+?)e$/;
        stem = re.exec(w)[1];
        if (mgr1.test(stem) || (meq1.test(stem) && !new RegExp('^' + C + v + '[^aeiouwxy]$').test(stem))) w = stem;
      }
      if (/ll$/.test(w) && mgr1.test(w)) w = w.replace(/.$/, '');
      if (fp === 'y') w = 'y' + w.substr(1);
      return w;
    }
    return { stem: stem };
  })();

  // ---------- Tokenizer ----------
  const STOPWORDS = new Set([
    'a','an','the','is','are','was','were','be','been','being','have','has','had',
    'do','does','did','will','would','should','could','can','may','might',
    'i','me','my','we','our','you','your','he','she','it','they','them','their',
    'this','that','these','those','of','in','on','at','to','for','with','by',
    'from','as','and','or','but','if','then','so','than','too','very','just',
    'also','please','pls','plz','hey','hi','hello','ok','okay'
  ]);

  function tokenize(text) {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[^a-z0-9%/\s]+/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 0 && !STOPWORDS.has(w));
  }

  function stemTokens(tokens) {
    return tokens.map(t => stemmer.stem(t));
  }

  // ---------- Levenshtein distance (typo tolerance) ----------
  function levenshtein(a, b) {
    if (a === b) return 0;
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  // Fuzzy equality: does token `t` match keyword `kw`?
  // Allows 1 edit for words <= 6 chars, 2 edits for longer words
  function fuzzyEqual(t, kw) {
    if (t === kw) return true;
    const dist = levenshtein(t, kw);
    const maxLen = Math.max(t.length, kw.length);
    if (maxLen <= 4) return dist === 0;
    if (maxLen <= 6) return dist <= 1;
    return dist <= 2;
  }

  // ---------- TF-IDF cosine similarity ----------
  function buildTfIdf(documents) {
    // documents: array of token arrays
    const N = documents.length;
    const df = new Map();          // term -> doc frequency
    const docTermFreqs = [];       // per-doc term -> count

    for (const tokens of documents) {
      const tf = new Map();
      for (const t of tokens) {
        tf.set(t, (tf.get(t) || 0) + 1);
      }
      docTermFreqs.push(tf);
      for (const term of tf.keys()) {
        df.set(term, (df.get(term) || 0) + 1);
      }
    }

    const idf = new Map();
    for (const [term, freq] of df) {
      idf.set(term, Math.log((N + 1) / (freq + 1)) + 1);
    }

    // per-doc TF-IDF vector + L2 norm
    const vectors = docTermFreqs.map(tf => {
      const vec = new Map();
      let normSq = 0;
      for (const [term, count] of tf) {
        const w = (count / tokens.length) * idf.get(term);
        vec.set(term, w);
        normSq += w * w;
      }
      return { vec, norm: Math.sqrt(normSq) };
    });

    return { idf, vectors, docTermFreqs };
  }

  function cosineSimilarity(queryTokens, idf, docVec) {
    const qTf = new Map();
    for (const t of queryTokens) qTf.set(t, (qTf.get(t) || 0) + 1);

    let dot = 0;
    let qNormSq = 0;
    for (const [term, count] of qTf) {
      const w = (count / queryTokens.length) * (idf.get(term) || 0);
      qNormSq += w * w;
      if (docVec.vec.has(term)) {
        dot += w * docVec.vec.get(term);
      }
    }
    const qNorm = Math.sqrt(qNormSq);
    if (qNorm === 0 || docVec.norm === 0) return 0;
    return dot / (qNorm * docVec.norm);
  }

  // ---------- Public API ----------
  const XtronNLP = {
    stem: (w) => stemmer.stem(w),
    tokenize: tokenize,
    stemTokens: stemTokens,
    levenshtein: levenshtein,
    fuzzyEqual: fuzzyEqual,

    /**
     * Score how well a user message matches a single memory entry.
     * Uses BOTH:
     *   - keyword group hits (with fuzzy + stemmed matching)
     *   - TF-IDF cosine similarity against the entry's response text
     *
     * Returns { score, groupHits, requiredGroups, cosine, matched }
     */
    scoreMemoryEntry(userTokens, userStems, memoryEntry, idf, docVector) {
      const normText = userTokens.join(' ');

      // Keyword group matching with stemming + fuzzy
      let groupHits = 0;
      const requiredGroups = memoryEntry.keywords.length;

      for (const group of memoryEntry.keywords) {
        const hit = group.some(kw => {
          const kwStem = stemmer.stem(kw);
          // exact stem match
          if (userStems.includes(kwStem)) return true;
          // fuzzy match against user tokens
          return userTokens.some(t => fuzzyEqual(t, kw) || fuzzyEqual(stemmer.stem(t), kwStem));
        });
        if (hit) groupHits++;
      }

      // Exclude check
      let excluded = false;
      if (memoryEntry.exclude) {
        excluded = memoryEntry.exclude.some(w => normText.includes(w));
      }

      // TF-IDF cosine (against the response text — proxy for intent topic)
      const cosine = idf && docVector ? cosineSimilarity(userStems, idf, docVector) : 0;

      // Combined score:
      //   keyword coverage (0..1) weighted 70%
      //   cosine similarity (0..1) weighted 30%
      const coverage = requiredGroups > 0 ? groupHits / requiredGroups : 0;
      const score = excluded ? 0 : (coverage * 0.7 + cosine * 0.3);

      return {
        score: Math.round(score * 100) / 100,
        groupHits,
        requiredGroups,
        cosine: Math.round(cosine * 100) / 100,
        excluded
      };
    },

    /**
     * Build the TF-IDF index once from an array of memory entries.
     * Call this once after constructing XtronChat.
     */
    buildIndex(memoryEntries) {
      const docs = memoryEntries.map(entry =>
        stemTokens(tokenize(entry.response || ''))
      );
      const tfidf = buildTfIdf(docs);
      return {
        idf: tfidf.idf,
        vectors: tfidf.vectors,
        docs: docs
      };
    },

    /**
     * Full match pass. Returns array of { entry, score, ... } sorted desc.
     * threshold: minimum combined score to accept (0..1)
     */
    matchAll(userMessage, memoryEntries, index, threshold = 0.45) {
      const tokens = tokenize(userMessage);
      const stems = stemTokens(tokens);
      if (stems.length === 0) return [];

      const results = [];
      for (let i = 0; i < memoryEntries.length; i++) {
        const entry = memoryEntries[i];
        const docVec = index.vectors[i];
        const r = this.scoreMemoryEntry(stems, stems, entry, index.idf, docVec);
        if (!r.excluded && r.groupHits === r.requiredGroups && r.score >= threshold) {
          results.push({ entry, ...r });
        }
      }
      results.sort((a, b) => b.score - a.score);
      return results;
    }
  };

  global.XtronNLP = XtronNLP;

})(typeof window !== 'undefined' ? window : globalThis);