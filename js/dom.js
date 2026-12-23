// 小工具：从带注音的诗句 HTML 中取纯文本（给 TTS 用）
export function stripTags(html){
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent;
}
