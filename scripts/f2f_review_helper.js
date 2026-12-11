/**
 * Helper compartido para sintetizar automáticamente hitos de Review & Progress Portfolio
 * al final de cada unidad intermedia (A -> B -> C -> D -> R) en los 6 libros face2face.
 * Evita duplicar el End of Course Review que ya existe en la última unidad (U10D / U12D).
 */

function compactText(str, maxLen = 110) {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).trimEnd() + '…';
}

function toCanDoPhrase(goal) {
  const clean = String(goal || '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  if (!clean) return 'use the unit language accurately';
  return clean.charAt(0).toLowerCase() + clean.slice(1);
}

function curateUnitVocab(unitLessons, minItems = 12, maxItems = 16) {
  const seen = new Set();
  const selected = [];
  const pools = unitLessons.map(l => (Array.isArray(l[7]) ? l[7] : []));

  // Selección balanceada round-robin entre A, B, C y D
  let round = 0;
  let addedInRound = true;
  while (selected.length < maxItems && addedInRound) {
    addedInRound = false;
    for (const pool of pools) {
      if (selected.length >= maxItems) break;
      if (round < pool.length) {
        const raw = String(pool[round] || '').trim();
        const key = raw.toLowerCase();
        if (raw && !seen.has(key)) {
          seen.add(key);
          selected.push(raw);
          addedInRound = true;
        }
      }
    }
    round++;
  }

  // Si todavía faltan ítems para llegar al mínimo, completar con cualquier término restante
  if (selected.length < minItems) {
    for (const pool of pools) {
      for (const item of pool) {
        if (selected.length >= minItems) break;
        const raw = String(item || '').trim();
        const key = raw.toLowerCase();
        if (raw && !seen.has(key)) {
          seen.add(key);
          selected.push(raw);
        }
      }
    }
  }

  return selected;
}

function consolidateUnitVocabRules(unitLessons, vocabRulesMap, unitNum) {
  const consolidated = [];
  for (const lesson of unitLessons) {
    const id = lesson[0];
    const m = id.match(/-U\d{2}([A-D])-\d+$/);
    const letter = m ? m[1] : '';
    const rules = Array.isArray(vocabRulesMap?.[id]) ? vocabRulesMap[id] : [];
    for (const rule of rules) {
      if (!rule || typeof rule !== 'object') continue;
      consolidated.push({
        title: `[Unit ${unitNum}${letter}] ${rule.title || 'Key Pattern'}`,
        categories: Array.isArray(rule.categories) ? rule.categories.slice(0, 3) : [],
        tips: Array.isArray(rule.tips) ? rule.tips.slice(0, 2) : []
      });
    }
  }
  return consolidated.slice(0, 6);
}

/**
 * Expande un arreglo F2F_*_RAW insertando un hito <BOOK>-U<XX>R-1 tras la lección D
 * de cada unidad intermedia (omite la última unidad si su D ya es End of Course Review).
 */
function expandWithUnitReviews(rawRows, vocabRulesMap, bookCode, bookTitle) {
  const unitsOrder = [];
  const unitBuckets = new Map();

  for (const row of rawRows) {
    const id = row[0];
    const m = id.match(/-U(\d{2})([A-D])-\d+$/);
    if (!m) continue;
    const unitStr = m[1];
    if (!unitBuckets.has(unitStr)) {
      unitBuckets.set(unitStr, []);
      unitsOrder.push(unitStr);
    }
    unitBuckets.get(unitStr).push(row);
  }

  const expandedRows = [];
  const expandedVocabRules = { ...(vocabRulesMap || {}) };
  const lastUnitStr = unitsOrder[unitsOrder.length - 1];

  for (const unitStr of unitsOrder) {
    const unitLessons = unitBuckets.get(unitStr);
    for (const row of unitLessons) {
      expandedRows.push(row);
    }

    const lastLesson = unitLessons[unitLessons.length - 1];
    const isFinalEndOfCourseUnit =
      unitStr === lastUnitStr &&
      (/end of course review/i.test(lastLesson?.[2] || '') || /end of course review/i.test(lastLesson?.[4] || ''));

    if (isFinalEndOfCourseUnit) {
      continue;
    }

    const unitNum = parseInt(unitStr, 10);
    const cefr = unitLessons[0][1];
    const reviewId = `${bookCode}-U${unitStr}R-1`;
    const sourceRef = `${bookTitle} • Unit ${unitNum} Review & Progress Portfolio`;

    const byLetter = {};
    for (const l of unitLessons) {
      const lm = l[0].match(/-U\d{2}([A-D])-\d+$/);
      if (lm) byLetter[lm[1]] = l;
    }

    const lettersPresent = ['A', 'B', 'C', 'D'].filter(lt => byLetter[lt]);
    const canDoParts = lettersPresent.map(lt => `(${lt}) ${toCanDoPhrase(compactText(byLetter[lt][3], 95))}`);
    const communicativeGoal = `Review and consolidate Unit ${unitNum} through interleaved practice and Progress Portfolio self-assessment — I can: ${canDoParts.join('; ')}.`;

    const focusParts = lettersPresent.map(lt => `(${lt}) ${compactText(byLetter[lt][4], 85)}`);
    const coreFocus = `Unit ${unitNum} Integrated Review: ${focusParts.join(' | ')}`;

    const subPieces = lettersPresent.map(lt => [
      `Unit ${unitNum}${lt} review: ${compactText(byLetter[lt][4], 100)}`,
      'review'
    ]);
    subPieces.push([
      `Progress Portfolio self-assessment: evaluate Can-Do mastery across Unit ${unitNum} (${lettersPresent.join(', ')}) in spontaneous speaking`,
      'reinforce'
    ]);

    const outOfScope = `New grammar or vocabulary from Unit ${unitNum + 1} onwards; focus strictly on interleaving and consolidating Unit ${unitNum} (${lettersPresent.join('–')}).`;
    const curatedVocab = curateUnitVocab(unitLessons, 12, 16);
    const consolidatedRules = consolidateUnitVocabRules(unitLessons, vocabRulesMap, unitNum);

    expandedRows.push([
      reviewId,
      cefr,
      sourceRef,
      communicativeGoal,
      coreFocus,
      subPieces,
      outOfScope,
      curatedVocab
    ]);
    expandedVocabRules[reviewId] = consolidatedRules;
  }

  return {
    rows: expandedRows,
    vocabRules: expandedVocabRules
  };
}

module.exports = {
  expandWithUnitReviews
};
