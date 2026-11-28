const classroomSlides = 'https://github.com/Zhuuuuu55/EduNexus/tree/09e5e02fbd3ff5b6b024c10ec7b638f088302086/assets/learning-showcase/research-v2';
const digitalSlides = 'https://github.com/Zhuuuuu55/EduNexus/tree/47d65d62aea6710c47b6390f5374e6707b62ce57/digital-human';
const diagramPath = 'digital-human/assets/diagrams/';
const diagrams = {
  classroom: [
    ['classroom-interruption.png', '插问后的课堂接续', '先记住正在讲授的位置，处理提问后回到对应课件页。'],
    [diagramPath + 'voice-architecture-paper.png', '数字人语音播放链路', '从教学习题或课件定位讲授上下文，经语音生成、数字人渲染和播放反馈接续讲解。']
  ],
  knowledge: [
    ['notes-save-protocol.png', '笔记如何保存到指定位置', '从当前课堂或对话发起保存，确认目标笔记本及写入状态。']
  ],
  'oj-visualization': [
    [diagramPath + 'algorithm-control-paper.svg', '算法步骤与数字人同步', '同一步骤更新图示、代码和讲稿，再由播放完成事件推进。']
  ]
};

export function figuresFor (group) {
  return (diagrams[group.anchor] ?? []).map(([file, title, caption]) => {
    const digital = file.startsWith(diagramPath);
    return {
      id: file, title, caption, type: '技术图解',
      src: new URL(digital ? file : 'showcase-figures/' + file, import.meta.url),
      source: digital ? digitalSlides : classroomSlides
    };
  });
}
