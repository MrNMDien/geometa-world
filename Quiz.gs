var LEVELS = {
  'dễ':  { n: 4, allow: ['độc nhất', 'hiếm'] },
  'vừa': { n: 3, allow: ['hiếm', 'phổ biến'] },
  'khó': { n: 2, allow: ['phổ biến'] },
  'cụm': { n: 3, allow: ['hiếm', 'phổ biến'], cluster: true }
};

function makeQuestion(level, clusterId) {
  var cfg = LEVELS[level] || LEVELS['vừa'];
  var d = getDataset();

  // 1. nuoc dich - uu tien nuoc hay gap; che do cum thi gioi han trong cum
  var pool = d.countries.filter(function (c) {
    return c.verified === 'xong' && Number(c.frequency) >= 2;
  });
  if (cfg.cluster && clusterId) {
    pool = pool.filter(function (c) { return Number(c.cluster) === Number(clusterId); });
  }
  if (!pool.length) {
    return { error: 'Chưa đủ dữ liệu để ra câu hỏi (cần verified=xong, frequency>=2).' };
  }
  var target = pool[Math.floor(Math.random() * pool.length)];

  // 2. manh moi hop muc kho
  var clues = d.clues
    .filter(function (c) { return c.iso === target.iso && cfg.allow.indexOf(c.uniqueness) !== -1; })
    .sort(function () { return Math.random() - 0.5; })
    .slice(0, cfg.n);

  if (clues.length < 2) {
    // thieu du lieu cho nuoc nay o muc kho nay - thu nuoc khac, chan de quy vo han
    var others = pool.filter(function (c) { return c.iso !== target.iso; });
    if (!others.length) return { error: 'Chưa đủ manh mối cho chế độ "' + level + '".' };
    return makeQuestion(level, clusterId);
  }

  // 3. dap an nhieu - day la diem mau chot cua toan bo quiz
  var distractors;

  if (cfg.cluster) {
    // che do cum: ca 4 dap an cung mot cum, khong lay ra ngoai
    distractors = d.countries
      .filter(function (c) { return Number(c.cluster) === Number(target.cluster) && c.iso !== target.iso; })
      .map(function (c) { return c.iso; })
      .sort(function () { return Math.random() - 0.5; });
  } else {
    // cac che do khac: uu tien nuoc de nham, KHONG random toan cau
    distractors = d.confusions
      .filter(function (x) { return x.iso_a === target.iso || x.iso_b === target.iso; })
      .sort(function (a, b) { return Number(b.level) - Number(a.level); })
      .map(function (x) { return x.iso_a === target.iso ? x.iso_b : x.iso_a; });

    if (distractors.length < 3) {
      var sameRegion = d.countries
        .filter(function (c) { return c.region === target.region && c.iso !== target.iso; })
        .map(function (c) { return c.iso; });
      distractors = distractors.concat(sameRegion);
    }
    if (distractors.length < 3) {
      var rest = d.countries
        .filter(function (c) { return c.iso !== target.iso && distractors.indexOf(c.iso) === -1; })
        .map(function (c) { return c.iso; })
        .sort(function () { return Math.random() - 0.5; });
      distractors = distractors.concat(rest);
    }
  }

  distractors = Array.from(new Set(distractors)).slice(0, 3);

  var options = [target.iso].concat(distractors).sort(function () { return Math.random() - 0.5; });

  return {
    answer: target.iso,
    clues: clues.map(function (c) { return { category: c.category, text: c.text, scope: c.scope }; }),
    options: options.map(function (iso) {
      var c = d.countries.filter(function (x) { return x.iso === iso; })[0];
      return { iso: iso, name: c ? c.name_vi : iso };
    })
  };
}

/** Giai thich khi tra loi sai. */
function explain(answerIso, chosenIso) {
  var d = getDataset();
  var pair = d.confusions.filter(function (x) {
    return (x.iso_a === answerIso && x.iso_b === chosenIso) ||
           (x.iso_b === answerIso && x.iso_a === chosenIso);
  })[0];

  var strongest = d.clues
    .filter(function (c) { return c.iso === answerIso; })
    .sort(function (a, b) { return Number(b.weight) - Number(a.weight); })[0];

  return {
    correct: d.countries.filter(function (c) { return c.iso === answerIso; })[0],
    keyClue: strongest ? strongest.text : '',
    howToTell: pair ? pair.how_to_tell : ''
  };
}
