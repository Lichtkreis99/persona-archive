/* 移植并修改自 tianxingleo/ACGTI（Apache-2.0） · Copyright 2026 Li Tianxing */
(function () {
  'use strict';
  const D = PA.data('ACGTI_DATA'), Q = D.questions, C = D.characters, U = D.ui;
  const { questionDimensionWeights, characterProbabilities:characterProbabilitiesData, characters:charactersData } = D;
  const chineseNames = new Map(window.ACGTI_DATA.characters.map(c => [c.id,c.name]));
  const ANSWER_MIN = -3, ANSWER_MAX = 3;
  const isAnsweredValue = value => Number.isFinite(value) && value >= ANSWER_MIN && value <= ANSWER_MAX;
  // 对应原站 characterProbability.ts，下列函数与原函数同名。
  const probabilityDataset = characterProbabilitiesData

  const CHARACTER_PROBABILITY_RUNS = probabilityDataset.runs
  const CHARACTER_PROBABILITY_SEED = probabilityDataset.seed

  // 对应原函数 getCharacterPopulationProbability
  function getCharacterPopulationProbability(characterId) {
    if (!characterId) {
      return 0
    }

    return probabilityDataset.probabilities[characterId] ?? 0
  }

  // 对应原函数 formatCharacterProbability
  function formatCharacterProbability(probability) {
    if (probability <= 0) {
      return '0'
    }

    if (probability < 0.01) {
      return '<0.01'
    }

    return probability.toFixed(2).replace(/\.?0+$/, '')
  }

  // 对应原站 characterRarity.ts，下列函数与原函数同名。
  const characterDataset = charactersData

  const hiddenCharacterIds = new Set(
    characterDataset
      .filter((character) => character.hidden)
      .map((character) => character.id),
  )

  const rarityPlan = [
    { tier: 'ur', cumulativeShare: 0.02 },
    { tier: 'ssr', cumulativeShare: 0.07 },
    { tier: 'sr', cumulativeShare: 0.2 },
    { tier: 'r', cumulativeShare: 1 },
  ]

  const rankedNormalCharacters = Object.entries(probabilityDataset.probabilities)
    .filter(([characterId]) => !hiddenCharacterIds.has(characterId))
    .sort((left, right) => {
      if (left[1] !== right[1]) {
        return left[1] - right[1]
      }

      return left[0].localeCompare(right[0])
    })

  const totalCharacters = rankedNormalCharacters.length
  const totalProbability = rankedNormalCharacters.reduce((sum, [, probability]) => sum + probability, 0)

  const rarityMetaMap = new Map()

  let runningProbability = 0
  let currentTierIndex = 0
  let currentBucketStartRank = 1
  let currentBucketStartShare = 0
  let currentBucketTier = rarityPlan[0].tier
  let bucketRanks = []
  let bucketCharacterIds = []

  rankedNormalCharacters.forEach(([characterId, probability], index) => {
    const rank = index + 1
    const nextRunningProbability = runningProbability + probability
    const nextShare = totalProbability > 0 ? nextRunningProbability / totalProbability : 0

    while (
      currentTierIndex < rarityPlan.length - 1
      && nextShare > rarityPlan[currentTierIndex].cumulativeShare
  ) {
      currentTierIndex += 1
    }

    const tier = rarityPlan[currentTierIndex].tier

    if (bucketRanks.length > 0 && tier !== currentBucketTier) {
      finalizeBucket(currentBucketTier, bucketRanks, bucketCharacterIds, currentBucketStartShare, runningProbability / totalProbability)
      currentBucketTier = tier
      currentBucketStartRank = rank
      currentBucketStartShare = runningProbability / totalProbability
      bucketRanks = []
      bucketCharacterIds = []
    }

    bucketRanks.push(rank)
    bucketCharacterIds.push(characterId)
    runningProbability = nextRunningProbability

    if (rank === totalCharacters) {
      finalizeBucket(currentBucketTier, bucketRanks, bucketCharacterIds, currentBucketStartShare, nextShare)
    }
  })

  Object.entries(probabilityDataset.probabilities)
    .filter(([characterId]) => hiddenCharacterIds.has(characterId))
    .sort((left, right) => left[0].localeCompare(right[0]))
    .forEach(([characterId, probability], index, entries) => {
      rarityMetaMap.set(characterId, {
        tier: 'ex',
        rank: index + 1,
        total: entries.length,
        rarityIndex: getRarityIndex(probability),
        probability,
        rarerThanPercent: entries.length > 1
          ? Math.round(((entries.length - index - 1) / (entries.length - 1)) * 100)
          : 0,
        topPercent: 100,
        rangeStartPercent: 0,
        rangeEndPercent: 100,
        startRank: 1,
        endRank: entries.length,
      })
    })

  // 对应原函数 finalizeBucket
  function finalizeBucket(
    tier,
    ranks,
    characterIds,
    rangeStartShare,
    rangeEndShare,
  ) {
    const startRank = currentBucketStartRank
    const endRank = ranks[ranks.length - 1]
    const rangeStartPercent = Math.round(rangeStartShare * 100)
    const rangeEndPercent = Math.round(rangeEndShare * 100)

    characterIds.forEach((characterId, bucketIndex) => {
      const rank = ranks[bucketIndex]
      const probability = probabilityDataset.probabilities[characterId] ?? 0

      rarityMetaMap.set(characterId, {
        tier,
        rank,
        total: totalCharacters,
        rarityIndex: getRarityIndex(probability),
        probability,
        rarerThanPercent: totalCharacters > 1
          ? Math.round(((totalCharacters - rank) / (totalCharacters - 1)) * 100)
          : 0,
        topPercent: rangeEndPercent,
        rangeStartPercent,
        rangeEndPercent,
        startRank,
        endRank,
      })
    })
  }

  // 对应原函数 getRarityIndex
  function getRarityIndex(probability) {
    const safeProbability = Math.max(probability / 100, 0.000001)
    return Number((-Math.log2(safeProbability)).toFixed(1))
  }

  // 对应原函数 getCharacterRarityMeta
  function getCharacterRarityMeta(characterId) {
    if (!characterId) {
      return null
    }

    return rarityMetaMap.get(characterId) ?? null
  }

  // 对应原站 quizEngine.ts，下列函数与原函数同名。
  const DIMENSION_LETTERS = {
    'E_I': ['E', 'I'],
    'S_N': ['S', 'N'],
    'T_F': ['T', 'F'],
    'J_P': ['J', 'P']
  }

  const TYPE_TO_ARCHETYPE = {
    INTJ: 'shadow-strategist',
    INTP: 'icebound-observer',
    ENTJ: 'oathbound-captain',
    ENTP: 'trickster-orbit',
    INFJ: 'gentle-healer',
    INFP: 'moonlit-guardian',
    ENFJ: 'luminous-lead',
    ENFP: 'trickster-orbit',
    ISTJ: 'moonlit-guardian',
    ISFJ: 'gentle-healer',
    ESTJ: 'oathbound-captain',
    ESFJ: 'luminous-lead',
    ISTP: 'icebound-observer',
    ISFP: 'moonlit-guardian',
    ESTP: 'chaos-spark',
    ESFP: 'chaos-spark',
  }

  const ROLE_TO_ARCHETYPE = {
    hero: 'luminous-lead',
    strategist: 'shadow-strategist',
    guardian: 'moonlit-guardian',
    lonewolf: 'icebound-observer',
    healer: 'gentle-healer',
    berserker: 'chaos-spark',
    trickster: 'trickster-orbit',
    ruler: 'oathbound-captain',
  }

  const QUESTION_WEIGHT_FALLBACKS = {
    'E_I': { hero: 2, trickster: 2, healer: 1, lonewolf: -2, strategist: -1 },
    'S_N': { strategist: 2, trickster: 2, healer: 1, ruler: -1, guardian: -1 },
    'T_F': { strategist: 2, ruler: 1, healer: -2, guardian: -1, berserker: 1 },
    'J_P': { ruler: 2, guardian: 1, strategist: 1, trickster: -2, berserker: -1 },
  }

  const VECTOR_AXES = ['expression', 'temperature', 'judgement', 'order', 'agency', 'aura']
  const ARCHETYPE_IDS = Object.values(ROLE_TO_ARCHETYPE)

  const MBTI_WEIGHT = 0.25
  const ARCHETYPE_WEIGHT = 0.28
  const VECTOR_WEIGHT = 0.27
  const CHARACTER_SPECIFIC_WEIGHT = 0.2

  // 逐题维度权重覆盖表（基于真实反馈数据校准）。
  // 覆盖语义为“整体替换”：表中列出的题目会完全取代题目自带的 dimension/sign 计分，
  // 未列出的维度权重归零（含置 0 的降噪题），不在表中的题目沿用自身维度。
  const DIMENSION_SCORE_WEIGHTS = questionDimensionWeights

  const MBTI_PATTERN = /^[EI][SN][TF][JP]$/
  // 对应原函数 calculateQuizResult
  function calculateQuizResult({
    answers,
    questions,
    archetypes,
    characters,
  }) {
    const answerProfile = buildAnswerProfile({
      answers,
      questions,
      archetypes,
    })
    const { scores, mbtiCode, archetypeRaw, userVector, matchedArchetype }= answerProfile
    const characterRankings = rankCharactersByProfile({
      scores,
      characters,
      archetypeRaw,
      userVector,
      answers,
      questionIndexById: buildQuestionIndexById(questions),
    })
    const featuredCharacter = characterRankings[0]?.character ?? null
    const charMatches = characterRankings.slice(0, 3).map((item) => item.character)
    const topCharacterMatches = characterRankings.slice(0, 4).map((item) => ({
      character: item.character,
      score: calculateCharacterMatchScore(item),
      probability: getCharacterPopulationProbability(item.character.id),
    }))
    const roleCode = featuredCharacter?.code ?? 'UNKN'
    const matchScore = calculateCharacterMatchScore(characterRankings[0])
    const matchProbability = getCharacterPopulationProbability(featuredCharacter?.id)

    return {
      code: roleCode,
      mbtiCode,
      scores,
      archetype: matchedArchetype,
      matchedArchetype,
      tags: [matchedArchetype.narrativeRole, ...matchedArchetype.tags].slice(0, 6),
      matchScore,
      matchProbability,
      characterMatches: charMatches,
      topCharacterMatches,
      featuredCharacter,
    }
  }

  // 对应原函数 buildAnswerProfile
  function buildAnswerProfile({
    answers,
    questions,
    archetypes,
  }) {
    const rawScores = {
      'E_I': 0, 'S_N': 0, 'T_F': 0, 'J_P': 0
    }
    const directionalMaxScores = {
      'E_I': { positive: 0, negative: 0 },
      'S_N': { positive: 0, negative: 0 },
      'T_F': { positive: 0, negative: 0 },
      'J_P': { positive: 0, negative: 0 }
    }
    const archetypeRaw = createEmptyArchetypeAccumulator()
    const userVector = createEmptyUserVector()
    const archetypeMap = new Map(archetypes.map((item) => [item.id, item]))

    questions.forEach((question, index) => {
      const answer = answers[index]
      if (!isAnsweredValue(answer)) {
        return
      }

      const dimensionWeights = DIMENSION_SCORE_WEIGHTS[question.id] ?? { [question.dimension]: question.sign }
      for (const [pair, weight] of Object.entries(dimensionWeights)) {
        if (!weight) {
          continue
        }

        rawScores[pair] += answer * weight
        if (weight > 0) {
          directionalMaxScores[pair].positive += ANSWER_MAX * weight
        } else {
          directionalMaxScores[pair].negative += ANSWER_MAX * Math.abs(weight)
        }
      }

      const normalizedWeights = normalizeQuestionWeights(question.weights ?? QUESTION_WEIGHT_FALLBACKS[question.dimension])

      for (const role of Object.keys(normalizedWeights)) {
        const value = normalizedWeights[role] ?? 0
        const archetypeId = ROLE_TO_ARCHETYPE[role]
        const archetype = archetypeMap.get(archetypeId)
        if (!archetype || value === 0) {
          continue
        }

        const weightedAnswer = answer * value
        archetypeRaw[archetypeId] += weightedAnswer

        for (const axis of VECTOR_AXES) {
          userVector[axis] += weightedAnswer * archetype.vector[axis]
        }
      }
    })

    const scores = {}
    let mbtiCode = ''

    for (const [pair, [posLetter, negLetter]] of Object.entries(DIMENSION_LETTERS)) {
      const score = normalizeDimensionScore(rawScores[pair], directionalMaxScores[pair])
      // 平局规则：score === 0 时偏向正字母（E/S/T/J），四维全中性会得到 ESTJ。
      // 这是 16personalities 风格的既定取舍：UI 的 percentage 恒 >= 50，不展示“完全中立”。
      const dominant = score >= 0 ? posLetter : negLetter
      const intensity = Math.min(1, Math.abs(score))
      const percentage = Math.round(50 + (intensity * 50))

      scores[pair] = {
        pair,
        score,
        dominant,
        percentage
      }
      mbtiCode += dominant
    }

    return {
      scores,
      mbtiCode,
      archetypeRaw,
      userVector,
      matchedArchetype: pickMatchedArchetype(archetypes, archetypeRaw, mbtiCode),
    }
  }

  // 对应原函数 createEmptyArchetypeAccumulator
  function createEmptyArchetypeAccumulator() {
    return ARCHETYPE_IDS.reduce((acc, id) => {
      acc[id] = 0
      return acc
    }, {})
  }

  // 对应原函数 createEmptyUserVector
  function createEmptyUserVector() {
    return VECTOR_AXES.reduce((acc, axis) => {
      acc[axis] = 0
      return acc
    }, {})
  }

  // 对应原函数 normalizeDimensionScore
  function normalizeDimensionScore(
    rawScore,
    directionalMax,
  ) {
    // 按答案作用方向分别归一化：即使某方向的题目权重总量不足 1 也不放大百分比
    let normalized
    if (rawScore >= 0) {
      normalized = directionalMax.positive > 0 ? rawScore / directionalMax.positive : 0
    } else {
      normalized = directionalMax.negative > 0 ? rawScore / directionalMax.negative : 0
    }

    // 权重覆盖表允许负权重（翻转语义）：反向作答负权重题会向正向注入
    // 没有对应正向容量的分数，可能把比值推过 1。这里夹回 [-1, 1] 保住量纲契约。
    return Math.max(-1, Math.min(1, normalized))
  }

  // 对应原函数 normalizeQuestionWeights
  function normalizeQuestionWeights(weights) {
    const completed = Object.keys(ROLE_TO_ARCHETYPE).reduce((acc, role) => {
      const typedRole = role
      acc[typedRole] = weights[typedRole] ?? 0
      return acc
    }, {})

    const values = Object.values(completed)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    const centered = Object.fromEntries(
      Object.entries(completed).map(([key, value]) => [key, value - mean])
    )

    const norm = Object.values(centered).reduce((sum, value) => sum + Math.abs(value), 0) || 1

    return Object.fromEntries(
      Object.entries(centered).map(([key, value]) => [key, value / norm])
    )
  }

  // 对应原函数 pickMatchedArchetype
  function pickMatchedArchetype(
    archetypes,
    archetypeRaw,
    finalCode,
  ) {
    const sortedByScore = [...archetypes].sort((left, right) => {
      const delta = archetypeRaw[right.id] - archetypeRaw[left.id]
      if (delta !== 0) {
        return delta
      }

      return left.id.localeCompare(right.id, 'en')
    })

    const fallback =
      sortedByScore[0] ??
      resolveArchetypeForMbti(finalCode, archetypes) ??
      // archetypes 来自固定的 archetypes.json（8 条），空数组不可能发生；
      // 这里仍显式兜底避免类型欺瞒
      archetypes[0]
    return fallback
  }

  // 对应原函数 rankCharactersByProfile
  function rankCharactersByProfile({
    scores,
    characters,
    archetypeRaw,
    userVector,
    answers,
    questionIndexById,
  }) {
    return [...characters]
      .map((character) => {
        const mbti = scoreFlexibleMbti(character, scores)
        const archetype = scoreArchetype(character.archetypeId, archetypeRaw)
        const vector = scoreVector(userVector, character.vector)
        const specific = scoreCharacterSpecific(userVector, character, answers, questionIndexById)
        const total =
          MBTI_WEIGHT * mbti +
          ARCHETYPE_WEIGHT * archetype +
          VECTOR_WEIGHT * vector +
          CHARACTER_SPECIFIC_WEIGHT * specific
        const weightedTotal = total * (character.matchWeight ?? 1)

        return {
          character,
          total: weightedTotal,
          mbti,
          archetype,
          vector,
          specific,
        }
      })
      .sort((left, right) => {
        const totalDelta = right.total - left.total
        if (Math.abs(totalDelta) > 0.005) {
          return totalDelta
        }

        const archetypeDelta = right.archetype - left.archetype
        if (Math.abs(archetypeDelta) > 0.005) {
          return archetypeDelta
        }

        const vectorDelta = right.vector - left.vector
        if (Math.abs(vectorDelta) > 0.005) {
          return vectorDelta
        }

        const specificDelta = right.specific - left.specific
        if (Math.abs(specificDelta) > 0.005) {
          return specificDelta
        }

        // 同分兜底按中文名排序，保证榜次稳定
        return chineseNames.get(left.character.id).localeCompare(chineseNames.get(right.character.id), 'zh-Hans-CN')
      })
  }

  // 对应原函数 scoreMbti
  function scoreMbti(
    matchCode,
    scores,
  ) {
    const code = matchCode.toUpperCase()
    if (!MBTI_PATTERN.test(code)) {
      return 0
    }

    const pairs = ['E_I', 'S_N', 'T_F', 'J_P']
    let total = 0

    for (let index = 0; index < pairs.length; index += 1) {
      const pair = pairs[index]
      const actual = scores[pair]
      const expectedLetter = code[index]
      total += actual.dominant === expectedLetter ? actual.percentage : 100 - actual.percentage
    }

    return total / 400
  }

  // 对应原函数 scoreFlexibleMbti
  function scoreFlexibleMbti(
    character,
    scores,
  ) {
    const codes = [character.matchCode, ...(character.matchCodeFlex ?? [])]
    return codes.reduce((best, code) => Math.max(best, scoreMbti(code, scores)), 0)
  }

  // 对应原函数 scoreArchetype
  function scoreArchetype(archetypeId, archetypeRaw) {
    const values = Object.values(archetypeRaw)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const spread = max - min

    if (spread <= 0.0001) {
      return archetypeRaw[archetypeId] >= 0 ? 0.55 : 0.45
    }

    return (archetypeRaw[archetypeId] - min) / spread
  }

  // 对应原函数 scoreVector
  function scoreVector(
    userVector,
    characterVector,
  ) {
    const cosine = cosineSimilarity(userVector, characterVector)
    return (cosine + 1) / 2
  }

  // 对应原函数 scoreCharacterSpecific
  function scoreCharacterSpecific(
    userVector,
    character,
    answers,
    questionIndexById,
  ) {
    const uniqueAxes = character.signature?.uniqueAxes
    const questionAffinity = character.signature?.questionAffinity ?? []

    const axisScore = !uniqueAxes || !Object.keys(uniqueAxes).length
      ? scoreVector(userVector, character.vector)
      : scoreUniqueAxes(userVector, uniqueAxes)

    if (!questionAffinity.length) {
      return axisScore
    }

    const affinityScore = scoreQuestionAffinity(questionAffinity, answers, questionIndexById)
    return axisScore * 0.45 + affinityScore * 0.55
  }

  // 对应原函数 scoreUniqueAxes
  function scoreUniqueAxes(
    userVector,
    uniqueAxes,
  ) {
    let weightedScore = 0
    let weightTotal = 0

    for (const axis of Object.keys(uniqueAxes)) {
      const expected = uniqueAxes[axis] ?? 0
      const actual = userVector[axis]
      const axisWeight = Math.max(0.5, Math.abs(expected))
      const distance = Math.abs(actual - expected)
      // 角色签名轴需要更强的辨识度，否则极端画像会被相邻的泛型角色长期压住。
      const normalizedDistance = Math.min(1, distance / 6)
      const similarity = Math.max(0, 1 - normalizedDistance)
      weightedScore += similarity * axisWeight
      weightTotal += axisWeight
    }

    return weightTotal ? weightedScore / weightTotal : 0.5
  }

  // 对应原函数 scoreQuestionAffinity
  function scoreQuestionAffinity(
    affinities,
    answers,
    questionIndexById,
  ) {
    let weightedScore = 0
    let weightTotal = 0

    for (const affinity of affinities) {
      // 用 id -> 下标映射并校验题目确实存在，题库增删后签名不会静默指错题
      const questionIndex = questionIndexById.get(affinity.questionId)
      if (questionIndex === undefined) {
        console.warn(`[quizEngine] 角色签名引用了不存在的题目: ${affinity.questionId}`)
        continue
      }

      const answer = answers[questionIndex]
      if (!isAnsweredValue(answer)) {
        continue
      }

      const weight = affinity.weight ?? 1
      weightedScore += evaluateAffinity(answer, affinity.expected) * weight
      weightTotal += weight
    }

    return weightTotal ? weightedScore / weightTotal : 0.5
  }

  // 对应原函数 evaluateAffinity
  function evaluateAffinity(answer, expected) {
    if (expected === 'agree') {
      return Math.max(0, (answer + 3) / 6)
    }

    if (expected === 'disagree') {
      return Math.max(0, (3 - answer) / 6)
    }

    return Math.max(0, 1 - Math.abs(answer) / 3)
  }

  // 对应原函数 buildQuestionIndexById
  function buildQuestionIndexById(questions) {
    const indexById = new Map()
    questions.forEach((question, index) => {
      indexById.set(question.id, index)
    })
    return indexById
  }

  // 对应原函数 cosineSimilarity
  function cosineSimilarity(
    left,
    right,
  ) {
    let dot = 0
    let leftMagnitude = 0
    let rightMagnitude = 0

    for (const axis of VECTOR_AXES) {
      dot += left[axis] * right[axis]
      leftMagnitude += left[axis] * left[axis]
      rightMagnitude += right[axis] * right[axis]
    }

    const denominator = Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude)
    if (!denominator) {
      return 0
    }

    return dot / denominator
  }

  // 对应原函数 normalizeMbtiCode
  function normalizeMbtiCode(mbtiCode) {
    const normalized = mbtiCode.trim().toUpperCase()
    return MBTI_PATTERN.test(normalized) ? normalized : null
  }

  // 对应原函数 resolveArchetypeForMbti
  function resolveArchetypeForMbti(mbtiCode, archetypes) {
    const normalized = normalizeMbtiCode(mbtiCode)

    if (!normalized) {
      return null
    }

    const matchedArchetypeId = TYPE_TO_ARCHETYPE[normalized]
    return (
      archetypes.find((item) => item.id === matchedArchetypeId) ??
      archetypes.find((item) => item.id === 'luminous-lead') ??
      null
    )
  }

  // 对应原函数 calculateCharacterMatchScore
  function calculateCharacterMatchScore(topMatch) {
    if (!topMatch) {
      return 60
    }

    return Math.max(60, Math.min(99, Math.round(topMatch.total * 100)))
  }
  function evaluate(answers) {
    return calculateQuizResult({answers, questions:Q, archetypes:D.archetypes, characters:C});
  }
  D.engine = { evaluate, getCharacterRarityMeta };

  const L = PA.L, esc = PA.ctx.esc, KEY = 'pa.acgti.progress';
  const meta = L('39 题 · 113 位角色','39 questions · 113 characters');
  const cover = '#/v/acgti';
  const shell = html => `<div class="ac wrap">${html}</div>`;
  const atlasLink = () => `<a href="${cover}/atlas">${L('翻翻设定集','Character sheets')}</a>`;
  const source = () => `<footer>${L('修改自','Adapted from')} <a href="https://acgti.tianxingleo.top/" target="_blank" rel="noopener">ACGTI</a> · tianxingleo · Apache-2.0 · ${L('非官方','Unofficial')}</footer>`;
  const label = title => `<div class="ac-label"><span>${title}</span><span>ACGTI　/　13</span></div>`;
  const button = (id,name,ghost=false) => `<button class="btn${ghost?' ghost':''}" id="ac-${id}">${name}</button>`;
  let fresh = false;

  function valid(answers,date) {
    if (typeof answers !== 'string' || !/^[0-6]{39}$/.test(answers) ||
        typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const time = Date.parse(date+'T00:00:00Z');
    return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === date;
  }
  function pack(r) {
    return r && !Array.isArray(r) && valid(r.answers,r.date) ? [1,r.answers,r.date] : null;
  }
  function unpack(a) {
    return Array.isArray(a) && a.length === 3 && a[0] === 1 && valid(a[1],a[2]) ? {answers:a[1],date:a[2]} : null;
  }
  const score = rec => evaluate(Array.from(rec.answers,x => 3-Number(x)));
  // 只存连续答过的前缀。回看不会抹掉后面已经拍好的镜头。
  function validProgress(s) {
    return s?.version === 1 && typeof s.answers === 'string' && /^[0-6]{0,39}$/.test(s.answers) &&
      Number.isInteger(s.step) && s.step >= 0 && s.step <= s.answers.length;
  }
  function intro(view,ctx) {
    const st = ctx.kv.get(KEY), resume = validProgress(st) && st.answers.length, me = ctx.db.me;
    view.innerHTML = shell(`<header class="ac-sheet ac-cover">
      ${label(L('动画摄影表','EXPOSURE SHEET'))}
      <div class="ac-title"><small>${L('作品名','TITLE')}</small><h1>ACGTI</h1>
      <h2>${L('二次元角色原型测试','ACG Type Indicator')}</h2><p>${meta}</p></div>
      <label>${L('姓名签','Name')} ${me.name ? `<b>${esc(me.name)}</b>` : `<input id="sname" class="field" maxlength="24" autocomplete="given-name" placeholder="${L('在此签名','Sign here')}">`}</label>
      <div class="btn-row">${button('start',L('开始测试','Start'))}
      ${resume ? button('resume',L('继续上次进度','Resume')+' · '+resume+'/39',true) : ''}${atlasLink()}</div>
      </header>${source()}`);
    const input = view.querySelector('#sname'), start = view.querySelector('#ac-start');
    function begin(s) {
      if (!me.name && input?.value.trim()) { me.name = input.value.trim().slice(0,24); ctx.save(); }
      ctx.kv.set(KEY,s);
      fresh = false;
      location.hash = cover+'/quiz';
    }
    start.addEventListener('click',()=>begin({version:1,step:0,answers:''}));
    if (resume) view.querySelector('#ac-resume').addEventListener('click',()=>begin(st));
    input?.addEventListener('keydown',e=>{ if (!e.isComposing && e.key==='Enter') start.click(); });
  }
  function quiz(view,ctx) {
    const s = ctx.kv.get(KEY);
    if (!validProgress(s)) { location.hash = '#/v/acgti'; return; }
    let timer, stopped = false;
    const save = () => ctx.kv.set(KEY,s);
    const answer = () => s.answers[s.step];
    function move(step) {
      if (stopped || step < 0 || step > Q.length || (step > s.step && answer() === undefined)) return;
      clearTimeout(timer);
      s.step = step;
      save(); draw(); window.scrollTo(0,0);
    }
    function choose(n) {
      if (stopped || s.step === Q.length) return;
      clearTimeout(timer);
      s.answers = s.answers.slice(0,s.step)+n+s.answers.slice(s.step+1);
      save();
      view.querySelectorAll('[data-answer]').forEach((b,i) => {
        b.setAttribute('aria-pressed', String(i === n));
        b.classList.toggle('picked', i === n);
      });
      view.querySelector('#ac-next').disabled = false;
      timer = setTimeout(() => move(s.step + 1),ctx.ADVANCE_MS);
    }
    function key(e) {
      if (stopped || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.target?.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
      if (/^[1-7]$/.test(e.key)) { e.preventDefault(); choose(+e.key - 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(s.step + (e.key === 'ArrowLeft' ? -1 : 1)); }
    }
    function submit() {
      const rec = unpack([1,s.answers,ctx.today()]);
      if (!rec || stopped) return;
      stopped = true;
      ctx.saveResult('acgti',rec); ctx.kv.del(KEY);
      fresh = true; location.hash = '#/v/acgti/result';
    }
    function draw() {
      const q = Q[s.step], cut = String(Math.min(s.step+1,39)).padStart(2,'0');
      view.innerHTML = shell(`<article class="ac-sheet ac-quiz" data-fx="${ctx.fx}">
        ${label(L('镜头','CUT')+' '+cut+' / 39')}
        <div class="ac-strip" aria-hidden="true">${Q.map((_,i)=>`<i class="${i===s.step?'now':i<s.answers.length?'marked':''}"></i>`).join('')}</div>
        ${q ? `<small>${esc(q.scene)}</small><h1 tabindex="-1">${esc(q.text)}</h1>
          <div class="ac-scale">${U.scale.map((t,i)=>`<button data-answer="${i}" aria-pressed="${+answer()===i}" aria-label="${esc(t)}" style="--size:${38+16*Math.abs(3-i)}%">
          <i aria-hidden="true"></i><span>${esc(t)}</span>
          ${i === 0 || i === 6 ? `<span class="ac-end" aria-hidden="true">${i === 0 ? L('同意','Agree') : L('不同意','Disagree')}</span>` : ''}<kbd>${i+1}</kbd></button>`).join('')}</div>
          <p>${L('1–7 选择 · ← → 翻页','1–7 to choose · ← → to turn pages')}</p>` :
          `<h1 tabindex="-1">${L('39 个镜头已拍完。','All 39 shots are ready.')}</h1>${button('submit',L('查看结果','View result'))}`}
        <div class="btn-row"><button class="btn ghost" id="ac-prev" ${s.step ? '' : 'disabled'}>${L('上一题','Previous')}</button>
        ${q ? `<button class="btn ghost" id="ac-next" ${answer()===undefined?'disabled':''}>${L('下一题','Next')}</button>` : ''}
        <a href="#/v/acgti">${L('暂存离开','Save and leave')}</a></div></article>`);
      view.querySelector('#ac-prev').addEventListener('click', () => move(s.step-1));
      if (q) {
        view.querySelectorAll('[data-answer]').forEach((b,i) => b.addEventListener('click', () => choose(i)));
        view.querySelector('#ac-next').addEventListener('click', () => move(s.step+1));
      } else view.querySelector('#ac-submit').addEventListener('click',submit);
      view.querySelector('h1').focus({ preventScroll:true });
    }
    document.addEventListener('keydown',key);
    ctx.onLeave(() => { stopped = true; clearTimeout(timer); document.removeEventListener('keydown',key); view.innerHTML = ''; });
    draw();
  }

  const path = c => c.image ? 'assets/img/acgti/'+c.image.split('/').pop() : '';
  function image(c,lazy=false) {
    const src = path(c);
    return `<span class="ac-art" style="position:relative;display:grid;place-items:center;aspect-ratio:3/4;width:100%;overflow:hidden">
      <b style="border:3px double currentColor;border-radius:50%;font:700 2em/2 var(--serif);width:2.2em;text-align:center">${esc(Array.from(c.name)[0])}</b>
      ${src ? `<img src="${esc(PA.ctx.asset(src))}" alt="${esc(c.name)}" ${lazy?'loading="lazy"':''} onload="this.previousElementSibling?.remove()" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">` : ''}</span>`;
  }
  const tags = list => `<div class="ac-tags">${list.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
  const format = (s,data) => esc(s.replace(/\{(\w+)\}/g,(_,k)=>data[k]));
  function rarity(c) {
    const m = getCharacterRarityMeta(c.id);
    return `<p>${format(U.populationProbability,{value:formatCharacterProbability(m.probability)})} · ${esc(U.rarityTiers[m.tier])}</p>
      <small>${format(U.rarityRank,m)}<br>${format(U.rarityTierDescriptions[m.tier],{start:m.startRank,end:m.endRank,startPercent:m.rangeStartPercent,endPercent:m.rangeEndPercent})}</small>`;
  }
  function atlas(view,ctx) {
    const series = [...new Set(C.map(c=>c.series))];
    function select(id,title,list) {
      return `<select id="ac-${id}" aria-label="${title}"><option value="">${title}</option>${list.map((x,i)=>`<option value="${i}">${esc(x)}</option>`).join('')}</select>`;
    }
    view.innerHTML = shell(`<header class="ac-sheet">${label(L('角色资料','CHARACTERS'))}<h1>${L('设定集','Character sheets')}</h1>
      <a class="ac-back" href="${cover}">${L('返回扉页','Back to cover')}</a></header>
      <div class="ac-filter"><input id="ac-find" type="search" enterkeyhint="search" autocomplete="off" aria-label="${L('搜角色或作品','Search characters or series')}" placeholder="${L('搜角色或作品','Search characters or series')}">
      ${select('series',L('全部作品','All series'),series)}${select('type',L('全部原型','All archetypes'),D.archetypes.map(a=>a.name))}
      <output id="ac-count"></output></div>
      <div class="ac-grid"></div>${source()}`);
    const work = view.querySelector('#ac-series'), type = view.querySelector('#ac-type'), find = view.querySelector('#ac-find');
    let close;
    function draw() {
      // 星野露比与东海帝皇判分数据完全相同，原站同分按中文名排序取东海帝皇，所以她永远测不出（照原站，只作说明）
      const UNREACH = { 'hoshino-ruby': 'tokai-teio' };
      const unreach = c => { const o = UNREACH[c.id] && C.find(x => x.id === UNREACH[c.id]); return o ? `<p class="ac-unreach"><small>${L(`按原站规则测不出：判分数据与${esc(o.name)}完全相同，同分时原站取${esc(o.name)}。`, `Unreachable under the original rules: her scoring data is identical to ${esc(o.name)}'s, and ties go to ${esc(o.name)}.`)}</small></p>` : ''; };
      const shown = C.filter(c=>(!work.value || c.series===series[work.value]) &&
        (!type.value || c.archetypeId===D.archetypes[type.value].id) &&
        (c.name+' '+c.series).toLowerCase().includes(find.value.trim().toLowerCase()));
      view.querySelector('#ac-count').textContent = L(`${shown.length} 位`,`${shown.length}`);
      view.querySelector('.ac-grid').innerHTML = shown.map(c=>`<button class="ac-card" aria-haspopup="dialog">
        ${image(c,true)}<strong>${esc(c.name)}</strong><small>${esc(c.series)}</small></button>`).join('') || `<p>${L('没有符合条件的角色。','No matching characters.')}</p>`;
      view.querySelectorAll('.ac-card').forEach((el,i)=>el.addEventListener('click',()=>{
        close?.();
        const c = shown[i], a = D.archetypes.find(x=>x.id===c.archetypeId);
        close = ctx.modal(`<div class="ac-detail"><h2>${esc(c.name)} · ${esc(c.code)}</h2>
          ${image(c)}<p>${esc(c.series)} · ${esc(a.name)}</p><b>${esc(c.title)}</b>
          <p>${esc(c.note)}</p>${tags(c.tags)}${rarity(c)}${unreach(c)}
          <button class="btn" data-close>${L('合上设定稿','Close')}</button></div>`);
      }));
    }
    // 筛选栏吸在顶上，滑到一半改条件时回到第一排，免得停在空白处。
    const refine = () => { const grid = view.querySelector('.ac-grid'), past = grid.offsetTop-160 < window.scrollY; draw(); if (past) grid.scrollIntoView(); };
    work.addEventListener('change',refine);
    type.addEventListener('change',refine);
    find.addEventListener('input',refine);
    draw();
    ctx.onLeave(()=>close?.());
  }

  // 与原站 getHandlePosition 一致，左侧字母占优时从右端倒数百分比。
  const position = s => s.dominant===s.pair[0] ? 100-s.percentage : s.percentage;
  const pairs = Object.keys(DIMENSION_LETTERS);
  function scales(rows,names) {
    return pairs.map(pair=>{
      const labels = U.dimensions[pair];
      return `<div style="margin:22px 0">
        <div style="display:flex;justify-content:space-between"><span>${pair[0]} · ${esc(labels[0])}</span><span>${esc(labels[1])} · ${pair[2]}</span></div>
        ${rows.map((r,j)=>{
          const s = r.scores[pair], color = j?'#258e9b':'#d4563a';
          return `<div style="position:relative;margin:12px 8px 6px;height:7px;background:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 5%),linear-gradient(var(--rule),var(--rule)) center/100% 1px no-repeat">
            <i style="position:absolute;top:-3px;left:${position(s)}%;width:13px;height:13px;transform:translateX(-50%);background:${color};border-radius:${j?'0':'50%'}"></i></div>
            <small>${names?esc(names[j])+' · ':''}${s.percentage}% ${esc(labels[s.dominant===pair[0]?0:1])}</small>`;
        }).join('')}</div>`;
    }).join('');
  }
  function compare(a,b,names) {
    const rows = [score(a),score(b)], labels = [names.me,names.them];
    const diffs = pairs.map(k=>Math.abs(position(rows[0].scores[k])-position(rows[1].scores[k])));
    const list = v => pairs.filter((_,i)=>diffs[i]===v).map(k=>U.dimensions[k].join('/')).join(L('、',', '));
    const min = Math.min(...diffs), max = Math.max(...diffs);
    const line = min===max ? L('四个维度的差距相同。','All four gaps are equal.') :
      L('最接近的是'+list(min)+'，相差最远的是'+list(max)+'。','Closest on '+list(min)+'. Furthest apart on '+list(max)+'.');
    return `<div class="acgti-compare" style="overflow-wrap:anywhere">${rows[0].featuredCharacter.id===rows[1].featuredCharacter.id?`<h3>${L('撞角色了','Same character!')}</h3>`:''}
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;text-align:center">
      ${rows.map(({featuredCharacter:c},i)=>`<div><div style="max-width:130px;margin:auto">${image(c)}</div><b>${esc(c.name)}</b><p>${esc(labels[i])}</p></div>`).join('')}</div>
      ${scales(rows,labels)}<p>${esc(line)}</p></div>`;
  }
  function reveal(view,ctx,c) {
    const media = typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)');
    if (ctx.fx==='none' || media.matches) return;
    const host = view.querySelector('#ac-reveal'), report = view.querySelector('#ac-report');
    report.hidden = true;
    host.innerHTML = `<div class="ac-stage ${ctx.fx}"><p role="status">${L('摄影台 · 逐层曝光','Camera stand · Exposing layers')}</p>
      <div class="ac-light" aria-hidden="true">
        <div class="ac-cel ac-bg">BG</div>
        <div class="ac-cel ac-line">A1<svg viewBox="0 0 200 260" fill="none" stroke="currentColor"><circle cx="100" cy="106" r="77"/><path d="M100 6v238M12 106h176M24 226L174 24M34 195Q100 120 166 195"/></svg></div>
        <div class="ac-cel ac-paint">B1</div><div class="ac-print">${image(c)}</div>
        <b class="ac-code">${Array.from(c.code,(l,i)=>`<span style="animation-delay:${3050+i*120}ms">${esc(l)}</span>`).join('')}</b>
      </div>${button('skip',L('跳过动效，查看结果','Skip to result'),true)}</div>`;
    let done = false;
    const changed = e => { if (e.matches) open(); };
    function clean() {
      done = true;
      clearTimeout(timer);
      media.removeEventListener?.('change',changed);
      host.innerHTML = '';
    }
    function open() {
      if (done) return;
      clean();
      report.hidden = false;
      report.querySelector('h1').focus({preventScroll:true});
    }
    const timer = setTimeout(open,4600);
    view.querySelector('#ac-skip').addEventListener('click',open);
    media.addEventListener?.('change',changed);
    ctx.onLeave(clean);
  }
  function result(view,ctx,fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.acgti;
    if (!pack(rec)) { location.hash = cover; return; }
    const r = score(rec), c = r.featuredCharacter, a = r.matchedArchetype, animate = fresh && !friend;
    fresh = false;
    view.innerHTML = shell(`<div id="ac-reveal"></div><article id="ac-report">
      <header class="ac-sheet">${label(L('角色设定稿','MODEL SHEET'))}
        <div class="ac-hero">${image(c)}<div>
          <b class="ac-code">${esc(c.code)}</b><h1 tabindex="-1">${esc(c.name)}</h1>
          <small>${esc(c.series)}</small><h2>${esc(c.title)}</h2>
          <strong>${esc(U.match)}　${r.matchScore}%</strong>${rarity(c)}
          <p>${esc(owner.name||L('无名氏','Anonymous'))} · ${esc(rec.date)}</p>
        </div></div>
        <p>${esc(c.note)}</p>${tags(c.tags)}
      </header>
      <section class="ac-sheet">${label(L('原型','ARCHETYPE'))}
        <h2>${esc(a.name)} · ${esc(a.subtitle)}</h2>${tags(r.tags)}<p>${esc(a.description)}</p>
        <p><b>${esc(U.spotlight)}</b>　${esc(a.spotlight)}</p><p><b>${esc(U.weakness)}</b>　${esc(a.weakness)}</p>
      </section>
      <section class="ac-sheet">${label(esc(U.traitsTitle))}<h2>MBTI　${r.mbtiCode}</h2>
        ${scales([r])}<small>${esc(U.traitsDisclaimer)}</small></section>
      <section class="ac-sheet">${label(L('也像你的角色','OTHER MATCHES'))}
        <div class="ac-near">${r.topCharacterMatches.slice(1).map(({character:x,score},i)=>`<div>${image(x,true)}<strong>${i+2}. ${esc(x.name)}</strong><p>${score}%</p></div>`).join('')}</div>
      </section>
      <div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('与我对照','Compare with me')}</a>` : button('share',L('分享结果图','Share result image'))}
      <a href="#/me">${L('我的档案','My file')}</a><a href="${cover}">${L('重新测试','Start again')}</a>${atlasLink()}</div>
      ${source()}</article>`);
    if (!friend) view.querySelector('#ac-share').addEventListener('click',ctx.openShare);
    if (animate) reveal(view,ctx,c);
  }

  const stamp = c => ({name:c.name,code:c.code});
  PA.register({
    id:'acgti', no:'13', title:'ACGTI', sub:L('二次元角色原型','ACG Type Indicator'),
    desc:L('在摄影表上记下你的选择，看看哪位角色与你最像。','Mark your choices on the exposure sheet and meet your closest character.'),
    meta, color:'#056573', ready:true,
    route(view,parts,ctx) {
      const tasks = [], local = Object.create(ctx);
      local.onLeave = fn=>tasks.push(fn);
      ctx.onLeave(()=>{
        view.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
        tasks.forEach(fn=>fn());
      });
      if (parts[0]==='quiz') return quiz(view,local);
      if (parts[0]==='result') return result(view,local,parts[1]);
      if (parts[0]==='atlas') return atlas(view,local);
      intro(view,local);
    },
    pack, unpack, compare,
    stamp(rec) { return stamp(score(rec).featuredCharacter); },
    share(rec) {
      const c = score(rec).featuredCharacter;
      const line = c.note.match(/^.*?(?:[。！？!?]|\.(?=\s|$))[”’"」』]?/u)?.[0] || c.note;
      return {...stamp(c),tag:c.title,line,img:path(c)};
    }
  });
})();
