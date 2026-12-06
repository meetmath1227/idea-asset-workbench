(function () {
  'use strict';

  globalThis.exampleWorkspace = function () {
    const ago = days => new Date(Date.now() - days * 86400000).toISOString();
    const sample = (data, days) => ({ ...data, createdAt: ago(days), updatedAt: ago(days), example: true });

    const sources = [
      sample({ id: 'lakatos', title: 'Proofs and Refutations', kind: '文献', url: 'https://doi.org/10.1017/CBO9781139171472',
        notes: 'Imre Lakatos 借欧拉多面体公式的争论，展示猜想、证明与反例如何相互作用。可以沿证明的隐含引理追踪反例影响的局部，而后重新界定主张的适用范围。' }, 31),
      sample({ id: 'pearl', title: 'Causality', kind: '文献', url: 'https://doi.org/10.1017/CBO9780511803161',
        notes: 'Judea Pearl 区分观察、干预和反事实问题。改变时间粒度之前，可先写明因果图中对变量、因果顺序与潜在混杂的假设。' }, 26),
      sample({ id: 'ostrom', title: 'Governing the Commons', kind: '文献', url: 'https://doi.org/10.1017/CBO9780511807763',
        notes: 'Elinor Ostrom 用案例比较持续运作的公地治理制度。对比成文规则与实际执行的规则，可以帮助理解社群对同一分类标签赋予不同意义的条件。' }, 20),
      sample({ id: 'proof-notes', title: '证明阅读札记', kind: '笔记', url: '',
        notes: '并排比较同一命题的构造性证明和反证法。标记每一种证明在哪一步调用最强假设，记录尝试放松假设时失败的位置。' }, 12),
    ];

    const ideas = [
      sample({ id: 'counterexamples', title: '把反例做成边界地图', text: '如果按反例触及的证明步骤和假设把它们组织起来，是否能画出一个定理的边界地图？也许这张图可以提示哪些假设能放松，哪些局部引理必须保留。', kind: '假设',
        tags: ['反例', '证明方法'], sourceIds: ['lakatos', 'proof-notes'], method: 'manual' }, 0),
      sample({ id: 'portability', title: '证明的可迁移性可以衡量吗？', text: '比较同一命题的两种证明，给每一步记录它依赖的概念和显式假设。哪一种度量能预测这个证明能迁移到更一般的结构？', kind: '疑问',
        tags: ['证明方法', '概念迁移'], sourceIds: ['proof-notes'], method: 'manual' }, 1),
      sample({ id: 'classification', title: '用制度变迁理解分类漂移', text: '知识图谱里的概念分类也许类似社群的执行规则。即使标签原样保留，成员在长期使用中也可能改变它的边界。我想对照制度变迁案例，看看能否描述这种漂移。', kind: '联想',
        tags: ['知识组织', '制度分析'], sourceIds: ['ostrom'], method: 'manual' }, 2),
      sample({ id: 'causal-time', title: '时间粒度会改变因果方向吗？', text: '日级序列中先有干预后有响应，周级聚合后可能无法识别前后顺序。用一个已知机制的样例，比较聚合窗口怎样改变因果推断。', kind: '疑问',
        tags: ['因果推断', '时间尺度'], sourceIds: ['pearl'], method: 'manual' }, 4),
      sample({ id: 'verification', title: '把反例整理成检验协议', text: '借用软件回归检验的做法，为容易混淆的数学假设保存一组最小反例。每个反例都附带触发条件和检查步骤，为以后的概念推广提供检验协议。', kind: '推广',
        tags: ['反例', '研究设计', '概念迁移'], sourceIds: ['lakatos'], method: 'manual' }, 6),
      sample({ id: 'cognitive-provenance', title: '想法如何保留自己的来路', text: '记录观点时保留它所回应的段落，并记录在什么场景下修订了它。跨阶段重组时，再回到同一份资料看自己的判断哪里发生了变化。', kind: '观察',
        tags: ['资料溯源', '知识组织'], sourceIds: ['proof-notes'], method: 'manual' }, 9),
    ];

    const data = { schema: 1, ideas, sources, products: [] };
    const settings = (ideaIds, kind, direction = '') => ({ ideaIds, kind, direction, sourceIds: [], includeLinked: true });
    const version = (id, number, context, content, days, parentId = null, review = null) => ({
      id, number, date: ago(days), parentId, ...content, context, method: 'sample', review,
    });
    const review = (originality, grounding, actionability, notes, days) => ({
      scores: { originality, grounding, actionability }, notes, at: ago(days),
    });

    const proofContext = Research.contextFor(data, settings(['counterexamples', 'portability'], '研究构想'));
    const proofFirst = version('proof-v1', 1, proofContext, {
      title: '从反例出发绘制定理的边界',
      summary: '将定理的假设与证明步骤分开，记录最小反例击中的具体环节，借此比较不同证明的迁移潜力。',
      sections: [
        { title: '研究问题', text: '同一条定理的两个证明，是否会在不同的假设放松条件下失败？如果会，能否用反例集合定位两种证明的适用边界？' },
        { title: '研究路径', text: '给每一步证明标出它依赖的假设，为每个假设寻找最小反例。用一个二分矩阵记录反例使哪些步骤失效，比较不同证明的结构。' },
      ],
    }, 5, null, review(4, 3, 4, '需要区分主张失效和证明失效，再给出可操作的归类标准。', 4));
    const proofSecondContext = Research.contextFor(data, settings(['verification'], '研究构想', '给出反例归类标准。'), proofFirst);
    const proofSecond = version('proof-v2', 2, proofSecondContext, {
      title: '从反例出发绘制定理的边界',
      summary: '以“使命题失效”和“使特定证法失效”两类反例为轴，建立可以复核的边界图，再检验它能否预测证明的可迁移性。',
      sections: [
        { title: '本轮调整', text: '为每个案例分别检查原命题是否为真、证明在哪一步失效。将结果拆为命题边界和证明边界，记录初始假设与最小改动。' },
        { title: '最小研究方案', text: '选一个已有两种证明的定理，每次只移除一项假设。在两种证明上独立定位失败步骤，并用同一张矩阵保存反例、改动、命题真假和推论位置。' },
        { title: '下一步检验', text: '找一个结构相近的新命题，先用边界图预判哪些步骤可复用，再手工推导验证。记录所有预测失败的步骤及原因。' },
      ],
    }, 0, proofFirst.id, review(5, 4, 4, '下一轮先选一个小型定理，实际试跑矩阵的编码流程。', 0));

    const driftContext = Research.contextFor(data, settings(['classification', 'cognitive-provenance'], '论证提纲'));
    const drift = version('drift-v1', 1, driftContext, {
      title: '分类标签背后的执行规则',
      summary: '用制度分析里的“实际执行规则”概念观察分类标签的使用变化，通过带来源记录的案例分辨误用和概念迁移。',
      sections: [
        { title: '论证主张', text: '长期知识工作中的标签意义由实践中的使用边界塑造。保留标签更名、复用和重新定义的时序记录，有助于判断漂移发生的位置。' },
        { title: '案例路径', text: '挑选三个留有版本历史的标签，逐一对照定义和实际使用。检查标注分歧是否随社群成员、讨论语境或工作规范的变化而增加。' },
      ],
    }, 2);

    const causalContext = Research.contextFor(data, settings(['causal-time'], '可检验假设'));
    const causalFirst = version('causal-v1', 1, causalContext, {
      title: '聚合窗口与因果顺序的可辨识性',
      summary: '在机制明确的样例里以多个时间窗口重采样，观察因果事件的时序信息如何随聚合改变。',
      sections: [
        { title: '研究假设', text: '在干预和响应间隔接近聚合窗口的场景下，时间聚合会降低对两者先后顺序的辨识能力。' },
        { title: '初步检验', text: '固定一条干预与响应的模拟序列，分别以日和周为单位汇总。记录聚合前后先后顺序可辨识的事件数。' },
      ],
    }, 9, null, review(3, 3, 4, '让窗口的起始位置也改变，防止单个对齐方式偶然决定观察。', 8));
    const causalSecondContext = Research.contextFor(data, settings([], '可检验假设', '将聚合窗口的起始位置作为独立因素。'), causalFirst);
    const causalSecond = version('causal-v2', 2, causalSecondContext, {
      title: '聚合窗口与因果顺序的可辨识性',
      summary: '预设窗口长度、相位及事件间隔的组合，对照细粒度序列，观察不可辨识率的变化。',
      sections: [
        { title: '检验设计', text: '预先固定原始事件顺序，以不同窗口长度和起始位置进行重采样。用细粒度序列作为基准，统计成对事件落入同一窗口的比例。' },
        { title: '判定规则', text: '记录每个配置中丢失的时序信息与例外。若窗口越长并未普遍增加不可辨识率，按间隔、周期和相位重新分组。' },
      ],
    }, 4, causalFirst.id);

    data.products = [
      { ...sample({ id: 'proof-map', kind: '研究构想', versions: [proofFirst, proofSecond] }, 5), updatedAt: ago(0) },
      sample({ id: 'label-drift', kind: '论证提纲', versions: [drift] }, 2),
      { ...sample({ id: 'causal-window', kind: '可检验假设', versions: [causalFirst, causalSecond] }, 9), updatedAt: ago(4) },
    ];

    return data;
  };
})();
