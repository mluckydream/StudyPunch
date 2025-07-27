/**
 * 视频映射表
 * 支持按课程和周次配置视频信息
 */

export interface VideoConfig {
  videoUrl: string;
  videoId: string;
  title?: string;
  description?: string;
}

export interface VideoMappings {
  [courseCode: string]: {
    [week: string]: VideoConfig;
  };
}

// 视频映射表
export const videoMappings: VideoMappings = {
  cs336: {
    week1: {
      videoUrl: "https://www.youtube.com/watch?v=SQ3fZ1sAqXI&list=PLoROMvodv4rOY23Y0BoGoBGgQ1zmU_MT_&index=1",
      videoId: "SQ3fZ1sAqXI",
      title: "CS336 Lecture 1: Overview, tokenization",
      description: "Course introduction and fundamentals"
    },
    // week2: {
    //   videoUrl: "https://www.youtube.com/watch?v=msHyYioAyNE&list=PLoROMvodv4rOY23Y0BoGoBGgQ1zmU_MT_&index=2",
    //   videoId: "msHyYioAyNE",
    //   title: "Lecture 2: PyTorch, resource accounting",
    //   description: "Large scale training techniques"
    // }
  }
};

/**
 * 获取指定课程和周次的视频配置
 */
export function getVideoConfig(courseCode: string, week: string): VideoConfig | null {
  const course = videoMappings[courseCode.toLowerCase()];
  if (!course) return null;
  
  const weekKey = `week${week}`;
  return course[weekKey] || null;
}

/**
 * 从文件路径解析课程代码和周次
 * 例如: "quiz/cs336/week1.json" -> { courseCode: "cs336", week: "1" }
 */
export function parseQuizPath(filePath: string): { courseCode: string; week: string } | null {
  const match = filePath.match(/quiz\/([^\/]+)\/week(\d+)\.json$/);
  if (!match) return null;
  
  return {
    courseCode: match[1],
    week: match[2]
  };
}