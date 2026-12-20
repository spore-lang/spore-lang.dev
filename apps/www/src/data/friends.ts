export const friends = [
  {
    name: 'Silk',
    example: 'interpretation',
    en: {
      quote: 'Turn the leaf over.',
      story: 'Silk stitches a torn leaf into a seed pouch. Turn it inside out and it’s a hammock. The little jumping spider insists on testing both uses, even if the second takes all afternoon.',
      action: 'See how step has two uses',
    },
    'zh-CN': {
      name: '阿织',
      quote: '翻过来，还能再用。',
      story: '阿织把破叶子缝成了种子袋。袋口一翻，两头挂上树枝，又成了吊床。小跳蛛坚持两种用法都得亲自试一试，第二种试了整整一个下午。',
      action: '看看 step 的两种用法',
    },
  },
  {
    name: 'Pip',
    example: 'effects',
    en: {
      quote: 'I’ll bring back an answer.',
      story: 'With a tailwind, Pip is the fastest courier in the woods. When a letter leaves out the seed count, the little mushroom turns straight into the wind to ask the sender.',
      action: 'Follow a request to Ask',
    },
    'zh-CN': {
      name: '小邮',
      quote: '等我把回答带回来。',
      story: '顺风时，小邮是林子里最快的信使。这回信上没写寄了几粒种子。小蘑菇把信往怀里一揣，压低伞盖，顶着风回去问寄信人。',
      action: '追踪 read 发出的 Ask 请求',
    },
  },
  {
    name: 'Orbit',
    example: 'signature',
    en: {
      quote: 'I’ll add one!',
      story: 'Orbit slips a green seed into a leaf pocket and waves everyone over. The first envelope is empty. How many seeds go back? Orbit leaves a blank in the reply, just as `@{}` marks a gap in the code.',
      action: 'Find both holes in the code',
    },
    'zh-CN': {
      name: '小孢',
      quote: '我来添一粒！',
      story: '小孢把绿珠揣进叶兜，招呼大家过来。第一封来信是空的，该回寄几粒？它在回信上留了一格，就像代码里的 `@{}`，等伙伴们一起填上。',
      action: '找出代码里的两处空缺',
    },
  },
  {
    name: 'Ruler',
    example: 'refinement',
    en: {
      quote: 'Zero counts, too.',
      story: 'The most worn mark on Ruler’s tape is the zero. Whenever Pip sets an empty envelope aside, this sharp-eyed mole slips one seed into the reply. Even an empty letter deserves an answer.',
      action: 'Check the lower bound of Count',
    },
    'zh-CN': {
      name: '探探',
      quote: '零也算呀。',
      story: '探探的卷尺上，磨得最旧的就是零刻度。每当小邮把空信封搁到一边，这只鼹鼠就会悄悄往回信里放一粒种子。空着手来的朋友也该收到回信。',
      action: '看看 Count 为什么包含零',
    },
  },
  {
    name: 'Etch',
    example: 'counterexample',
    en: {
      quote: 'And the next hundred letters?',
      story: 'Etch writes “two in, three out” with a flourish of that inky tail. One letter checks out. A smudge on the cheek and a few drafts later, the newt has a proof that works for every letter.',
      action: 'Try n + 2 in the proof step',
    },
    'zh-CN': {
      name: '墨尾',
      quote: '那下一百封呢？',
      story: '墨尾提起笔尾，写下「寄来两粒，回寄三粒」。这只能说明一封信。等这只小螈想出能让每封信都经得起核对的证明，脸上已经多了一撇墨胡子。',
      action: '在「证明」一步试试 n + 2',
    },
  },
] as const;
