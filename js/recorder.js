// 录音跟读：MediaRecorder 采集 + 离线声学分析（时长/节奏峰值/响亮度）→ 三维评分
// 隐私红线：录音只在内存里，不落盘不上传；页面离开即焚
export class FollowRecorder {
  constructor(){
    this.stream = null;
    this.recorder = null;
    this.chunks = [];
    this.blob = null;
    this.buffer = null;   // AudioBuffer（解码后）
    this.duration = 0;
  }
  async start(){
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
    this.recorder = new MediaRecorder(this.stream, mime ? { mimeType: mime } : undefined);
    this.chunks = [];
    this.recorder.ondataavailable = e => { if(e.data.size) this.chunks.push(e.data); };
    this.recorder.start();
    return true;
  }
  recording(){ return !!this.recorder && this.recorder.state === 'recording'; }
  stop(){
    return new Promise(res => {
      this.recorder.onstop = async () => {
        this.stream.getTracks().forEach(t => t.stop());
        const type = this.recorder.mimeType || 'audio/webm';
        this.blob = new Blob(this.chunks, { type });
        this.chunks = [];
        try {
          const ac = new (window.AudioContext || window.webkitAudioContext)();
          const buf = await ac.decodeAudioData(await this.blob.arrayBuffer());
          this.buffer = buf;
          this.duration = buf.duration;
          ac.close();
        } catch(e){ this.duration = 0; }
        res({ blob: this.blob, duration: this.duration });
      };
      this.recorder.stop();
    });
  }
  /* 声学分析：整体响亮度 + 100ms 窗口 RMS 峰值计数（≈音节数估计） */
  analyze(){
    if(!this.buffer) return null;
    const ch = this.buffer.getChannelData(0);
    const sr = this.buffer.sampleRate;
    const win = Math.round(sr * 0.1);
    const nWin = Math.floor(ch.length / win);
    const rms = [];
    for(let w = 0; w < nWin; w++){
      let sum = 0;
      for(let i = 0; i < win; i++){ const v = ch[w*win + i]; sum += v*v; }
      rms.push(Math.sqrt(sum / win));
    }
    const maxRms = Math.max(...rms, 0.0001);
    const loudRatio = maxRms > 0 ? (rms.reduce((a,b)=>a+b,0) / nWin) / maxRms : 0;
    // 峰值计数（带迟滞：超过阈值 55% 进入、低于 30% 退出）
    let peaks = 0, inPeak = false;
    const hi = Math.max(...rms) * 0.55, lo = Math.max(...rms) * 0.30;
    for(const v of rms){
      if(!inPeak && v > hi){ peaks++; inPeak = true; }
      else if(inPeak && v < lo) inPeak = false;
    }
    const activeWins = rms.filter(v => v > lo).length;
    const activeRatio = activeWins / Math.max(nWin, 1);   // 有效说话占比
    return { peaks, activeRatio, loudRatio: Math.min(loudRatio * 4, 1) };
  }
}

/* 三维评分：完整度（时长比）40 + 节奏（峰值≈字数）30 + 响亮 30 */
export function scoreFollow(analysis, refDuration, charCount){
  if(!analysis || !analysis.duration) return null;
  const dur = analysis.duration;
  const ratio = refDuration > 0 ? dur / refDuration : 0;
  let durScore = 100 * (ratio >= 0.7 && ratio <= 1.5 ? 1 : Math.max(0, 1 - Math.abs(Math.log(Math.max(ratio, 0.05)/Math.log(1.1))) / 3));
  durScore = Math.round(Math.min(durScore, 40));
  const idealPeaks = Math.max(charCount - 2, 4);            // 除去标点后音节近似字数
  const peakDev = Math.abs(analysis.peaks - idealPeaks) / idealPeaks;
  const rhythmScore = Math.round(30 * Math.max(0, 1 - peakDev));
  const loudScore = Math.round(30 * Math.min(1, analysis.loudRatio * 1.6 + 0.15));
  const total = Math.min(100, durScore + rhythmScore + loudScore);
  const verdict = total >= 85 ? '🎉 太棒了！读得又完整又有节奏！'
                : total >= 65 ? '👍 很棒！再大声一点、读慢一点就更完美'
                : total >= 40 ? '💪 不错！试试再读一遍，声音放大、一句一句来'
                : '🌱 没关系，跟着晓晓再听一遍，大声读出来！';
  return { total, durScore, rhythmScore, loudScore, ratio: Math.round(ratio*100)/100, verdict };
}
