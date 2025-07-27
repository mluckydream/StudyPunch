/**
 * Parse time format from explanation text 
 * Supports both "time 5:21–5:52" and "time 1:00:49–1:01:12" formats
 * Returns start and end times in seconds
 */
export function parseTimeRange(explanation: string): { startTime: number; endTime: number } | null {
  // 匹配 H:MM:SS 或 MM:SS 格式
  const timeMatch = explanation.match(/time\s+((?:\d+:)?\d+:\d+)[-–]((?:\d+:)?\d+:\d+)/);
  
  if (!timeMatch) {
    return null;
  }

  const [, startTimeStr, endTimeStr] = timeMatch;
  
  const parseTimeString = (timeStr: string): number => {
    const parts = timeStr.split(':').map(part => parseInt(part));
    
    if (parts.length === 2) {
      // MM:SS 格式
      const [minutes, seconds] = parts;
      return minutes * 60 + seconds;
    } else if (parts.length === 3) {
      // H:MM:SS 格式
      const [hours, minutes, seconds] = parts;
      return hours * 3600 + minutes * 60 + seconds;
    }
    
    return 0;
  };
  
  const startTime = parseTimeString(startTimeStr);
  const endTime = parseTimeString(endTimeStr);
  
  return { startTime, endTime };
}

/**
 * Remove time information from explanation text
 * Supports both "time 5:21–5:52" and "time 1:00:49–1:01:12" formats
 */
export function cleanExplanation(explanation: string): string {
  return explanation.replace(/time\s+((?:\d+:)?\d+:\d+)[-–]((?:\d+:)?\d+:\d+)/g, '').trim();
}

/**
 * Get formatted time range string for display
 */
export function getTimeRangeDisplay(explanation: string): string | null {
  const timeRange = parseTimeRange(explanation);
  if (!timeRange) return null;
  
  const startTime = formatTime(timeRange.startTime);
  const endTime = formatTime(timeRange.endTime);
  
  return `${startTime} - ${endTime}`;
}

/**
 * Convert seconds to H:MM:SS or MM:SS format
 */
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  if (hours > 0) {
    // H:MM:SS 格式
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  } else {
    // MM:SS 格式
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}