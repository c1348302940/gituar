function getConfig() {
  return {
    apiKey: process.env.DEEPSEEK_API_KEY || '',
    baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
  };
}

async function callDeepSeek(messages, temperature = 0.7) {
  const { apiKey, baseUrl, model } = getConfig();
  if (!apiKey) {
    return '⚠️ 请先配置 DEEPSEEK_API_KEY 环境变量。';
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} - ${err.slice(0, 200)}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'AI 返回为空，请重试。';
}

export async function generateSummary({ course_title, course_description, category, level }) {
  const levelMap = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
  const messages = [
    {
      role: 'system',
      content: '你是一位专业的吉他音乐理论教师，擅长用通俗易懂的方式讲解乐理知识。你的回答面向吉他学习者，要结合吉他指板、和弦、弹奏等实际场景。使用Markdown格式，包含小节标题，避免过于专业的术语。重点突出"对吉他手有什么用"。',
    },
    {
      role: 'user',
      content: `请为以下课程内容写出详细的乐理知识总结：

课程标题：${course_title}
课程描述：${course_description || '无'}
乐理分类：${category || '通用'}
难度等级：${levelMap[level] || '入门'}

要求：
1. 用2-3段话简单概括这节课的核心知识点
2. 列出3-5个关键要点（每个要点1-2句话）
3. 给出"吉他实战Tips"（如何在吉他上应用这些知识）
4. 如有必要，给出1个简单的练习建议

字数控制在300-500字。`,
    },
  ];
  return callDeepSeek(messages, 0.7);
}

export async function generateSheetMusic({ practice_type, level, topic }) {
  const practiceNames = {
    chord_change: '和弦转换',
    spider_walk: '爬格子',
    rhythm: '节奏训练',
  };
  const messages = [
    {
      role: 'system',
      content: '你是一位吉他教师，擅长为学员编写吉他六线谱。请输出纯文本格式的吉他Tab谱（六线谱），调弦默认EADGBE标准调弦。',
    },
    {
      role: 'user',
      content: `请为以下练习生成吉他练习乐谱：

练习类型：${practiceNames[practice_type] || practice_type}
难度：${level || '入门'}
主题：${topic || '通用练习'}

要求：
1. 输出一个简短的练习曲/练习片段（吉他六线谱Tab格式）
2. 标注每小节的和弦名称
3. 附上简短演奏提示（指法建议、节奏建议）
4. 总长度控制在8-16小节

使用纯文本ASCII Tab格式，例如：
e|-----------------|
B|-----------------|
G|-----0---0-------|
D|---2---2---2-----|
A|-3---------------|
E|-----------------|`,
    },
  ];
  return callDeepSeek(messages, 0.3);
}

export async function generateDailyPlan() {
  const messages = [
    {
      role: 'system',
      content: '你是一位吉他学习教练，擅长为学员制定每日学习计划。',
    },
    {
      role: 'user',
      content: `请为今天的吉他学习制定一个合理的每日计划。

要求：
1. 推荐1-2节乐理课程（从这些类别中选择：音与高音、音程、和弦、节奏、调式）
2. 推荐1-2个练习项目（和弦转换练习、爬格子练习、节奏训练）
3. 给出每个项目的建议时长
4. 给出一句激励语

请用中文回答，简洁明了。`,
    },
  ];
  return callDeepSeek(messages, 0.8);
}
