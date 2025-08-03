'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import YouTubePlayer from '@/components/YouTubePlayer';
import { parseTimeRange, cleanExplanation, getTimeRangeDisplay } from '@/lib/timeUtils';
import { getVideoConfig, parseQuizPath } from '@/config/videoMappings';

interface Question {
  problem_numer: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  answer: string;
  explaination: string;
}

interface QuizResultPageProps {
  quiz: {
    id: number;
    title: string;
    description: string | null;
    course_id: number;
    file_path?: string;
  };
  questions: Question[];
  courseName: string;
  attempt: {
    id: number;
    score: number;
    created_at: string;
    user_answers?: string[];
  } | null;
  userAnswers: string[];
  isFirstView?: boolean; // 标识是否为首次查看
}

export default function QuizResultPage({ 
  quiz, 
  questions, 
  courseName, 
  attempt, 
  userAnswers,
  isFirstView = false
}: QuizResultPageProps) {
  const router = useRouter();
  const [expandedVideos, setExpandedVideos] = useState<Set<number>>(new Set());
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Only show modal if this is the first view (directly after quiz submission)
  useEffect(() => {
    if (attempt && isFirstView) {
      setShowSuccessModal(true);
    }
  }, [attempt, isFirstView]);

  const scrollToQuestion = (questionNumber: number) => {
    const element = document.getElementById(`question-${questionNumber}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // 添加高亮效果
      element.classList.add('ring-2', 'ring-blue-500', 'ring-opacity-50');
      setTimeout(() => {
        element.classList.remove('ring-2', 'ring-blue-500', 'ring-opacity-50');
      }, 2000);
    }
  };

  const toggleVideo = (questionNumber: number) => {
    setExpandedVideos(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionNumber)) {
        newSet.delete(questionNumber);
      } else {
        newSet.add(questionNumber);
      }
      return newSet;
    });
  };

  // Debug logging
  console.log('QuizResultPage props:', {
    questionsCount: questions.length,
    userAnswersCount: userAnswers.length,
    userAnswers: userAnswers,
    attemptScore: attempt?.score,
    hasAttempt: !!attempt
  });

  // Handle missing attempt data
  if (!attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Result Not Available</h1>
          <p className="text-gray-600 mb-4">Unable to load quiz results.</p>
          <Button onClick={() => router.push(`/courses/${quiz.course_id}`)}>
            返回课程页面
          </Button>
        </div>
      </div>
    );
  }

  // 获取视频配置
  const videoConfig = quiz.file_path ? (() => {
    const pathInfo = parseQuizPath(quiz.file_path);
    return pathInfo ? getVideoConfig(pathInfo.courseCode, pathInfo.week) : null;
  })() : null;

  const handleBackToCourse = () => {
    router.push(`/courses/${quiz.course_id}`);
  };

  const handleRetakeQuiz = () => {
    router.push(`/quiz/${quiz.id}`);
  };

  // Extract week number from quiz title or file path for display
  const getQuizWeekInfo = () => {
    if (quiz.file_path) {
      const pathInfo = parseQuizPath(quiz.file_path);
      if (pathInfo) {
        return `Week ${pathInfo.week} Quiz`;
      }
    }
    // Fallback: try to extract from title
    const weekMatch = quiz.title.match(/week\s*(\d+)/i);
    if (weekMatch) {
      return `Week ${weekMatch[1]} Quiz`;
    }
    return 'Quiz';
  };

  const correctAnswers = userAnswers.filter((answer, index) => answer === questions[index].answer).length;
  const accuracyPercentage = Math.round((correctAnswers / questions.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-12 font-sans antialiased">
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform animate-in zoom-in-95 duration-300">
            <div className="text-center">
              {/* Celebration Icon */}
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-emerald-400 to-green-500 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                🎉 {getQuizWeekInfo()} 完成！
              </h3>
              
              <div className="mb-4">
                <p className="text-2xl font-black text-emerald-600 mb-1">
                  {correctAnswers}/{questions.length} 题正确
                </p>
                <p className="text-sm text-slate-600">
                  准确率 {accuracyPercentage}%
                </p>
              </div>

              {accuracyPercentage >= 80 ? (
                <p className="text-sm text-slate-700 mb-6 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                  🏆 <strong>出色表现！</strong><br />
                  你已经很好地掌握了这周的核心概念
                </p>
              ) : accuracyPercentage >= 60 ? (
                <p className="text-sm text-slate-700 mb-6 bg-amber-50 p-3 rounded-lg border border-amber-200">
                  📚 <strong>继续加油！</strong><br />
                  建议回顾错题解析，巩固理解
                </p>
              ) : (
                <p className="text-sm text-slate-700 mb-6 bg-blue-50 p-3 rounded-lg border border-blue-200">
                  💪 <strong>学习机会！</strong><br />
                  仔细查看解析，然后重新挑战吧
                </p>
              )}

              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
              >
                查看详细解析
              </button>
            </div>
          </div>
        </div>
      )}
      
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .bg-gradient-radial {
          background: radial-gradient(circle, var(--tw-gradient-stops));
        }
      `}</style>
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-xl shadow-xl border border-slate-200/60 overflow-hidden">
          {/* Beautiful Modern Header */}
          <div className="relative bg-gradient-to-br from-violet-900 via-blue-900 to-indigo-900 overflow-hidden">
            {/* Elegant Background Elements */}
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-blue-600/5 to-indigo-600/10"></div>
              <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-violet-400/15 to-transparent rounded-full animate-blob"></div>
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-radial from-blue-400/12 to-transparent rounded-full animate-blob animation-delay-2000"></div>
              <div className="absolute -bottom-8 left-20 w-64 h-64 bg-gradient-radial from-indigo-400/18 to-transparent rounded-full animate-blob animation-delay-4000"></div>
            </div>
            {/* Premium mesh pattern */}
            <div className="absolute inset-0 opacity-[0.02]" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M20 0v20h20V0H20zm0 40V20H0v20h20z'/%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: '40px 40px'
            }}></div>
            
            <div className="relative px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
              {/* Header Content */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl rounded-3xl shadow-2xl flex items-center justify-center border border-white/20 -mt-1">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-violet-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black bg-gradient-to-r from-white via-violet-100 to-blue-100 bg-clip-text text-transparent tracking-tight mb-2 leading-tight ml-1 mt-2">
                      Quiz Results
                    </h1>
                    <div className="flex items-center gap-3 mt-3 sm:hidden">
                      <div className="w-2 h-2 bg-slate-300 rounded-full"></div>
                      <span className="text-white/70 text-xs font-semibold tracking-wide">
                        {new Date(attempt.created_at).toLocaleString('zh-CN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
                
              </div>
              
              {/* Course Info Section - Simplified */}
              <div className="border-t border-white/10 pt-3 sm:pt-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg sm:text-xl font-bold text-white mb-1 truncate">
                      {quiz.title}
                    </h2>
                    <div className="flex items-center gap-2 text-white/80">
                      <span className="text-sm font-medium">{courseName}</span>
                    </div>
                  </div>
                  
                  <div className="hidden sm:block text-right">
                    <div className="text-sm text-white/80 font-medium">
                      {new Date(attempt.created_at).toLocaleString('zh-CN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            
            {/* Performance Metrics - Compact Design */}
            <div className="bg-white border border-slate-200 rounded-lg mb-6 overflow-hidden shadow-sm">
              <div className="p-3 sm:p-4">
                <div className="grid grid-cols-2 gap-3">
                  {/* Score Card */}
                  <div className="text-center p-3 bg-slate-50 rounded-lg">
                    <div className="mb-1">
                      <span className="text-xl sm:text-2xl font-black bg-gradient-to-br from-slate-800 to-slate-900 bg-clip-text text-transparent">
                        {attempt.score}
                      </span>
                      <span className="text-sm sm:text-lg font-medium text-slate-400 mx-1">/</span>
                      <span className="text-sm sm:text-lg font-medium text-slate-400">
                        {questions.length}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      最终得分
                    </div>
                  </div>
                  
                  {/* Accuracy Card */}
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="mb-1">
                      <span className="text-xl sm:text-2xl font-black bg-gradient-to-br from-blue-700 to-indigo-800 bg-clip-text text-transparent">
                        {Math.round((attempt.score / questions.length) * 100)}
                      </span>
                      <span className="text-sm sm:text-lg font-medium text-slate-500">
                        %
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      正确率
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Quiz Overview */}
          <div className="bg-white border border-slate-200 rounded-lg mb-8 overflow-hidden shadow-sm">
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Quiz Overview</h3>
              <p className="text-xs text-slate-600 mt-1">答题概览</p>
            </div>
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <p className="text-xs text-slate-600">点击题号跳转查看详情</p>
                {/* Legend */}
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-emerald-500 rounded-sm"></div>
                    <span className="text-slate-600">正确</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-rose-500 rounded-sm"></div>
                    <span className="text-slate-600">错误</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
                {questions.map((question, index) => {
                  const userAnswer = userAnswers[index] || '';
                  const isCorrect = userAnswer === question.answer;
                  
                  return (
                    <button
                      key={question.problem_numer}
                      onClick={() => scrollToQuestion(question.problem_numer)}
                      className={`w-12 h-12 rounded-lg flex items-center justify-center text-sm font-bold transition-all duration-200 hover:shadow-lg cursor-pointer ${
                        !userAnswer 
                          ? 'bg-slate-100 border-2 border-slate-300 text-slate-600 hover:bg-slate-200 hover:border-slate-400' 
                          : isCorrect 
                            ? 'bg-emerald-50 border-2 border-emerald-400 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-500' 
                            : 'bg-rose-50 border-2 border-rose-400 text-rose-700 hover:bg-rose-100 hover:border-rose-500'
                      }`}
                      title={`Question ${question.problem_numer}: ${!userAnswer ? 'Not answered' : isCorrect ? 'Correct' : 'Incorrect'}`}
                    >
                      {question.problem_numer}
                    </button>
                  );
                })}
              </div>
              
            </div>
          </div>

          {/* Professional Detailed Analysis Section */}
          <div className="bg-white border border-slate-200 rounded-lg mb-8 overflow-hidden shadow-sm">
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Detailed Analysis</h3>
              <p className="text-xs text-slate-600 mt-1">答题详情</p>
            </div>
            <div className="p-6">
              <div className="space-y-6">
            
              {questions.map((question, index) => {
                const userAnswer = userAnswers[index] || '';
                const isCorrect = userAnswer === question.answer;
                const optionEntries = Object.entries(question.options);
                
                return (
                  <div 
                    key={question.problem_numer} 
                    id={`question-${question.problem_numer}`}
                    className="bg-slate-50/50 border border-slate-200 rounded-lg p-6 transition-all duration-300 hover:shadow-md hover:bg-white"
                  >
                  <div className="mb-6">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="flex items-center justify-center w-8 h-8 bg-slate-100 rounded-lg flex-shrink-0">
                          <span className="text-sm font-bold text-slate-700">Q{question.problem_numer}</span>
                        </div>
                        <h4 className="text-lg font-semibold text-slate-900 leading-relaxed flex-1">
                          {question.question}
                        </h4>
                      </div>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm flex-shrink-0 ${
                        isCorrect 
                          ? 'bg-emerald-500' 
                          : 'bg-rose-500'
                      }`}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d={isCorrect ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Response Options */}
                    <div className="space-y-2 mb-6">
                      {optionEntries.map(([optionLetter, option]) => {
                        const isUserAnswer = userAnswer === optionLetter;
                        const isCorrectAnswer = question.answer === optionLetter;
                        
                        return (
                          <div 
                            key={optionLetter}
                            className={`p-3 rounded-lg border-2 text-sm font-medium leading-relaxed transition-all ${
                              isCorrectAnswer 
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : isUserAnswer 
                                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                                  : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-6 h-6 rounded bg-white border font-bold text-xs">
                                  {optionLetter}
                                </span>
                                <span>{option}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* Analysis & Explanation */}
                  <div className="bg-gradient-to-br from-slate-50/80 to-blue-50/30 rounded-lg p-4 border border-slate-200/60">
                    <div className="flex items-center gap-2 mb-3">
                      <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h5 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Explanation</h5>
                    </div>
                    <p className="text-slate-700 text-sm mb-3 leading-relaxed">
                      {cleanExplanation(question.explaination)}
                    </p>
                    
                    {/* YouTube Video Player - On Demand Loading */}
                    {videoConfig && (() => {
                      const timeRange = parseTimeRange(question.explaination);
                      const timeDisplay = getTimeRangeDisplay(question.explaination);
                      const isVideoExpanded = expandedVideos.has(question.problem_numer);
                      
                      return timeRange && timeDisplay ? (
                        <div className="mt-2 sm:mt-3">
                          <button
                            onClick={() => toggleVideo(question.problem_numer)}
                            className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 p-2 sm:p-3 bg-gradient-to-r from-gray-50 to-blue-50 hover:from-gray-100 hover:to-blue-100 rounded-md sm:rounded-lg border border-gray-200 hover:border-blue-300 transition-all duration-200 group"
                          >
                            <div className="flex items-center justify-between sm:justify-start gap-2">
                              <div className="flex items-center gap-1 sm:gap-1">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                                </svg>
                                <span className="text-xs sm:text-sm font-medium text-gray-700 group-hover:text-blue-700">
                                  {isVideoExpanded ? '隐藏视频' : '查看视频'}
                                </span>
                              </div>
                              <svg 
                                className={`w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:text-blue-600 transition-transform duration-200 sm:hidden ${
                                  isVideoExpanded ? 'rotate-180' : ''
                                }`} 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center bg-blue-100 px-2 py-1 rounded-full">
                                <svg className="w-2 h-2 sm:w-3 sm:h-3 text-blue-600 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <circle cx="12" cy="12" r="10"/>
                                  <polyline points="12,6 12,12 16,14"/>
                                </svg>
                                <span className="text-xs font-mono text-blue-700 font-medium">{timeDisplay}</span>
                              </div>
                              <svg 
                                className={`w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:text-blue-600 transition-transform duration-200 hidden sm:block ${
                                  isVideoExpanded ? 'rotate-180' : ''
                                }`} 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </button>
                          
                          {isVideoExpanded && (
                            <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-gray-50 rounded-md sm:rounded-lg border border-gray-200">
                              <YouTubePlayer 
                                videoId={videoConfig.videoId}
                                startTime={timeRange.startTime}
                                endTime={timeRange.endTime}
                                timeDisplay={timeDisplay}
                              />
                            </div>
                          )}
                        </div>
                      ) : null;
                    })()}
                  </div>
                  </div>
                );
              })}
              </div>
            </div>
          </div>

          {/* Professional Action Center */}
          <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
            <div className="text-center mb-4">
              <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-1">Next Actions</h4>
              <p className="text-xs text-slate-600">继续学习或重新测验</p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
              <Button 
                onClick={handleBackToCourse} 
                variant="outline" 
                className="text-sm sm:text-base px-6 py-2.5 font-semibold tracking-wide shadow-sm hover:shadow-md transition-all duration-200 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                返回课程页面
              </Button>
              <Button 
                onClick={handleRetakeQuiz} 
                className="text-sm sm:text-base px-6 py-2.5 font-semibold tracking-wide shadow-sm hover:shadow-lg transition-all duration-200 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                重新测验
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}